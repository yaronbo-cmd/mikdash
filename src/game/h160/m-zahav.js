/* ── build 160 ── h160/m-zahav.js — station 11 "דישון מזבח הזהב" (spec §3.11; wave 4 nusach 1 §ב; tools 9.3/9.1). Pure.
 * Tamid 3:9 ✓, 6:1 ✓: "נטל הטני והניחו לפניו, והיה חופן ונותן לתוכו, ובאחרונה כיבד את השאר לתוכו". Tamid 3:6 ✓: "הטני... מחזיק קבין וחצי".
 *  · THE SCOOP (short): two or three scoops of most of the ash into the tani the left thumb holds at the rim.
 *  · THE SWEEP, the heart (PowerWash Simulator: the surface revealed at once, grime of two toughnesses, a wide or narrow nozzle, the last
 *    spot highlighted, a ding per finished part, no clock): the top is a grid of cells; a stroke passes cells; the ash gathers BEFORE the
 *    finger as a pile it carries (snow before a plough) and gold shows behind. SLOW and full contact = the ash is pulled; FAST = the
 *    carried ash flies to the floor. A stroke that stops is no fault: the pile stays where it stopped and a later stroke takes it on.
 *  · WIDE / NARROW (the left thumb): wide takes three rows, but on a horn's cells only half the ash (the angle is wrong); narrow one row,
 *    all of it.
 *  · A COARSE GRAIN (a chip of coal) shows before it is touched: tap it away; a stroke over it leaves a thin SCRATCH.
 *  · THREE SURFACES (open, the horns, the corners' rim): a surface clean = a gold flash and a ding. Three dings.
 *  · THE TANI holds a limited amount: a carried pile too big for it spills over the rim to the floor.
 *  · LEVEL B: a thick layer (sticky ash = two passes) and the horns. LEVEL C: THE WIND from the opened gate: it changes side every few
 *    seconds; the left thumb puts the kohen's body between the gate and the altar (north or south half); sweeping the unshielded half
 *    while the wind blows there loses the carried ash to the floor.
 * SCORE: 40 gold without a scratch; 40 a clean floor; 40 a tani that did not spill. */
import { base, clamp } from './m-common.js';
export const ZH = Object.freeze({ N: 8, FAST: 2.6, CAP: 6, SCOOPS: [2, 3, 3], WIND: 4, FLOOR_OK: 0.6, CLEAN: 0.01 });
const idx = (x, y) => y * ZH.N + x;
/** the surface of a cell: the horns (2 × 2 in each corner, B–C), the rim (the edge), the open middle */
export function surfaceOf(x, y, lv) { const e = ZH.N - 1, c = (q) => q <= 1 || q >= e - 1; if (lv >= 2 && c(x) && c(y)) return 'keren'; if (x === 0 || y === 0 || x === e || y === e) return 'pina'; return 'open'; }
export function makeZahav(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, N = ZH.N;
  const ash = Array.from({ length: N * N }, (_, i) => (lv === 1 ? 0.5 : 1) * (0.8 + 0.2 * (((i * 7 + n * 3) % 5) / 4)));
  const tough = Array.from({ length: N * N }, (_, i) => (lv >= 2 && (i * 5 + n) % 4 === 0 ? 2 : 1));   // (sticky ash: two passes)
  const grits = [[2, 3], [5, 5], [4, 1], [1, 5], [6, 2]].slice(0, lv + 1).map(([x, y]) => idx((x + n) % (N - 2) + 1, (y + 2 * n) % (N - 2) + 1));
  const M = base(o, { phase: 'scoop', ash, tough, grits, scoops: 0, piles: [], carry: 0, at: null, wide: lv === 1, scratch: 0, floor: 0, tani: 0, spill: false, rang: [], shield: 'mid', t: 0 });
  M.max = o.scoreless ? 0 : 120;
  M.surfaces = () => (lv >= 2 ? ['open', 'pina', 'keren'] : ['open', 'pina']);
  M.left = () => M.ash.reduce((a, b) => a + b, 0) + M.piles.reduce((a, p) => a + p.q, 0);
  M.total0 = M.left();
  /** the scoop: most of the open middle's ash into the tani */
  M.scoop = () => {
    if (M.phase !== 'scoop') return null;
    for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = idx(x, y); const t = M.ash[i] * 0.35; M.ash[i] -= t; M.tani += t; }
    M.scoops++; M.emit({ k: 'scoop', n: M.scoops });
    if (M.scoops >= ZH.SCOOPS[lv - 1]) { M.phase = 'sweep'; M.emit({ k: 'sweep' }); }
    return 'ok';
  };
  M.setWide = (w) => { M.wide = !!w; return M.wide; };
  M.setShield = (side) => { M.shield = side; return side; };
  /** level C: which half the wind blows on now ('n' north / 's' south / null) */
  M.wind = () => (lv === 3 && M.phase === 'sweep' ? (Math.floor(M.t / ZH.WIND) % 2 ? 's' : 'n') : null);
  M.time = (dt) => { M.t += dt; };
  M.tapGrit = (i) => { const k = M.grits.indexOf(i); if (k < 0 || M.phase !== 'sweep') return null; M.grits.splice(k, 1); M.emit({ k: 'grit', i }); return 'ok'; };
  /** one step of a stroke: the finger is over cell (x, y) at speed v (cells a second); the pile goes with it */
  M.pass = (x, y, v) => {
    if (M.phase !== 'sweep' || x < 0 || y < 0 || x >= N || y >= N) return null;
    const rows = M.wide ? [y - 1, y, y + 1] : [y];
    const fast = v > ZH.FAST;
    const w = M.wind(), open = w && !(M.shield === w) && ((w === 'n' && y < N / 2) || (w === 's' && y >= N / 2));
    for (const yy of rows) {
      if (yy < 0 || yy >= N) continue;
      const i = idx(x, yy);
      if (M.grits.includes(i)) { M.scratch++; M.grits.splice(M.grits.indexOf(i), 1); M.emit({ k: 'scratch', i }); }
      const keren = surfaceOf(x, yy, lv) === 'keren';
      let take = M.ash[i] / (M.tough[i] > 1 ? 2 : 1); if (M.tough[i] > 1) M.tough[i] = 1;
      if (M.wide && keren) take *= 0.5;
      M.ash[i] -= take; M.carry += take;
      for (let p = M.piles.length - 1; p >= 0; p--) if (M.piles[p].i === i) { M.carry += M.piles[p].q; M.piles.splice(p, 1); }
    }
    if ((fast || open) && M.carry > 0) { const lost = M.carry * (fast ? 0.6 : 0.4); M.carry -= lost; M.floor += lost; M.emit({ k: fast ? 'fly' : 'wind', x, y, q: lost }); }
    M.at = idx(x, y);
    M.ring();
    return M.carry;
  };
  /** the finger lifts: over the tani's edge (the east rim, the middle rows) the pile goes in; elsewhere it stays as a pile */
  M.lift = () => {
    if (M.phase !== 'sweep' || M.at == null) return null;
    const x = M.at % N, y = Math.floor(M.at / N), intoTani = x === N - 1 && y >= 2 && y <= N - 3;
    let r = 'pile';
    if (M.carry > 0.001) {
      if (intoTani) { if (M.carry > ZH.CAP) { const over = M.carry - ZH.CAP; M.floor += over; M.spill = true; M.emit({ k: 'spill', q: over }); M.tani += ZH.CAP; } else M.tani += M.carry; M.emit({ k: 'tani', q: M.carry }); r = 'tani'; }
      else M.piles.push({ i: M.at, q: M.carry });
    }
    M.carry = 0; M.at = null;
    M.ring();
    if (M.rang.length >= M.surfaces().length || M.left() <= ZH.CLEAN * M.total0) return M.end();   // (three dings = done; the last spots shine to lead there)
    return r;
  };
  /** a surface's ding once its cells are clean (PowerWash) */
  M.ring = () => {
    for (const s of M.surfaces()) {
      if (M.rang.includes(s)) continue;
      let q = 0, c = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (surfaceOf(x, y, lv) === s) { q += M.ash[idx(x, y)]; c++; }
      if (q / c < 0.03 && !M.piles.some((p) => surfaceOf(p.i % N, Math.floor(p.i / N), lv) === s)) { M.rang.push(s); M.emit({ k: 'ding', s }); }
    }
  };
  /** the last grains shine when a surface is almost clean */
  M.lastSpots = () => { const out = []; for (let i = 0; i < N * N; i++) if (M.ash[i] > 0.02 && M.ash[i] < 0.2) out.push(i); return out; };
  M.end = () => {
    M.add(M.scratch === 0 ? 40 : M.scratch === 1 ? 20 : 10, 'gold');
    M.add(M.floor <= ZH.FLOOR_OK ? 40 : M.floor <= 2 * ZH.FLOOR_OK ? 20 : 10, 'floor');
    M.add(M.spill ? 20 : 40, 'tani');
    return M.finish();
  };
  return M;
}
