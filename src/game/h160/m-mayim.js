/* ── build 160 ── h160/m-mayim.js — layer 3 of rank 4: the water works round Jerusalem (spec §6; wave 4 nusach 1 §יא–יב + nusach 3: the
 * shichin by the Yerushalmi; tools השיחין 9.2/9.2, אמת המים 9.0/9.0). Pure. Both on the map round Jerusalem [מח].
 * ── השיחין: Shekalim 5:1 ✓ ("נחוניה חופר שיחין"); Yerushalmi Shekalim 5:1 ✓ (he knew which rock holds water and which is cold, and the
 *    שרברובין — the water's veins — and where the water comes up). THE FIELD is a slope (10 × 6; the top row is where the rain comes from):
 *    soil (dig), soft (fast dig), rock (no digging), and on the rock THE VEINS drawn [מח]: a vein's END is where to deepen. The child digs
 *    channels and places pits (2 / 3 / 3), then "גשם": the water runs down the channels into the pits; a pit at a vein's end also gets
 *    the spring's water (a pit full without a channel). No water is lost (nusach 3). C: the pilgrims' road crosses the field (no digging
 *    on it: go round). SCORE: the pits full 40, the tries 40 (one rain = 40), the veins used 40 (B–C).
 * ── אמת המים: Yoma 31a ✓ (the amah from Etam to the court). The channel's shafts 3 / 7 / 7; ONE fault (a blockage; C: also a LEAK with a
 *    wet patch above it). Open a shaft: water seen = the fault is further down; dry = before. Find it in ≤ par openings (binary search),
 *    then fix it: SWEEP the blockage, SEAL the leak. */
import { base } from './m-common.js';
export const SC = Object.freeze({ W: 10, H: 6, PITS: [1, 3, 3] });
/** the field: 's' soil, 'f' soft, 'r' rock, 'v' a vein's end (on the rock's edge, diggable), 'd' the road (C) */
export function fieldFor(lv, n) {
  const F = Array.from({ length: SC.W * SC.H }, (_, i) => ((i * 7 + n) % 9 === 0 ? 'f' : 's'));
  const rock = [[3, 1], [4, 1], [3, 2], [6, 3], [7, 3], [6, 4]].map(([x, y]) => [(x + n) % SC.W, y]);
  for (const [x, y] of rock) F[y * SC.W + x] = 'r';
  const veins = lv >= 2 ? [[(5 + n) % SC.W, 2], [(8 + n) % SC.W, 4]] : [];
  for (const [x, y] of veins) F[y * SC.W + x] = 'v';
  if (lv === 3) for (let x = 0; x < SC.W; x++) if (F[3 * SC.W + x] === 's' && x % 3 !== 1) F[3 * SC.W + x] = 'd';
  return F;
}
export function makeShichin(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const field = fieldFor(lv, n);
  const M = base(o, { phase: 'dig', field, dug: [], pits: [], rains: 0, full: [], read: false });
  /** the lens: a tap on a rock shows its שרברובין and where they end [מח] */
  M.readRock = (x, y) => { if (M.phase !== 'dig' || M.cell(x, y) !== 'r') return null; if (!M.read) { M.read = true; M.emit({ k: 'veins' }); } return 'ok'; };
  M.max = o.scoreless ? 0 : 80 + (lv >= 2 ? 40 : 0);
  M.nPits = SC.PITS[lv - 1];
  const I = (x, y) => y * SC.W + x;
  M.cell = (x, y) => (x < 0 || y < 0 || x >= SC.W || y >= SC.H ? null : M.field[I(x, y)]);
  M.dig = (x, y) => { if (M.phase !== 'dig') return null; const c = M.cell(x, y); if (c == null || c === 'r' || c === 'd') { M.emit({ k: c === 'd' ? 'road' : 'rock', x, y }); return 'no'; } const i = I(x, y); if (M.dug.includes(i)) { M.dug.splice(M.dug.indexOf(i), 1); return 'fill'; } M.dug.push(i); M.emit({ k: 'dig', x, y, soft: c === 'f' }); return 'ok'; };
  M.pit = (x, y) => { if (M.phase !== 'dig') return null; const c = M.cell(x, y), i = I(x, y); if (c == null || c === 'r' || c === 'd') return 'no'; if (M.pits.includes(i)) { M.pits.splice(M.pits.indexOf(i), 1); return 'removed'; } if (M.pits.length >= M.nPits) return 'max'; M.pits.push(i); M.emit({ k: 'pit', x, y, vein: c === 'v' }); return 'ok'; };
  /** where the rain's water reaches: from the top row down through dug cells (4-neighbours) */
  M.wet = () => {
    const seen = new Set(), q = [];
    for (let x = 0; x < SC.W; x++) { const i = I(x, 0); if (M.dug.includes(i) || M.pits.includes(i)) { seen.add(i); q.push(i); } }
    while (q.length) { const i = q.shift(), x = i % SC.W, y = Math.floor(i / SC.W); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = I(x + dx, y + dy); if (x + dx < 0 || x + dx >= SC.W || y + dy < 0 || y + dy >= SC.H || seen.has(j)) continue; if (M.dug.includes(j) || M.pits.includes(j)) { seen.add(j); q.push(j); } } }
    return seen;
  };
  M.rain = () => {
    if (M.phase !== 'dig' || !M.pits.length) return null;
    M.rains++; const w = M.wet();
    M.full = M.pits.filter((i) => w.has(i) || M.field[i] === 'v');
    M.emit({ k: 'rain', full: M.full.slice(), of: M.pits.length, spring: M.pits.filter((i) => M.field[i] === 'v') });
    if (M.full.length >= M.nPits) {
      M.add(40, 'pits'); M.add(M.rains === 1 ? 40 : M.rains === 2 ? 20 : 10, 'tries');
      if (lv >= 2) { const v = M.pits.filter((i) => M.field[i] === 'v').length; M.add(v >= 2 ? 40 : v === 1 ? 20 : 10, 'veins'); }
      M.emit({ k: 'cistern' }); return M.finish();
    }
    return 'more';
  };
  M.out = () => ({ channels: M.dug.slice() });
  return M;
}
export const AM = Object.freeze({ SHAFTS: [4, 8, 8] });
export function makeAma(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const S = AM.SHAFTS[lv - 1];
  const fault = ((n * 3 + 2) % S) + 0.5;   // (between shaft ⌊f⌋ and the next)
  const kind = lv === 3 && n % 2 === 1 ? 'leak' : 'block';
  const M = base(o, { phase: 'find', shafts: S, fault, kind, opened: {}, opens: 0, guessErr: 0, fixErr: 0 });
  M.par = Math.ceil(Math.log2(S));   // (4 shafts: 2 openings; 8: 3, as the brief)
  M.max = o.scoreless ? 0 : 80;
  /** open shaft i (0..S−1): water flows there when it is BEFORE the fault (upstream) */
  M.open = (i) => { if (M.phase !== 'find' || i < 0 || i >= S || M.opened[i] != null) return null; M.opens++; const flow = i < M.fault; M.opened[i] = flow ? 'flow' : 'dry'; M.emit({ k: 'shaft', i, flow }); return M.opened[i]; };
  /** the patch C shows above a leak (a hint, not a proof) */
  M.wetPatch = () => (kind === 'leak' ? Math.floor(M.fault) + (n % 2 ? 0 : 1) : null);
  /** the fault is between shaft a and a+1 */
  M.mark = (a) => {
    if (M.phase !== 'find') return null;
    if (Math.floor(M.fault) !== a) { M.guessErr++; M.emit({ k: 'notHere', a }); return 'wrong'; }
    M.add(M.opens <= M.par && M.guessErr === 0 ? 40 : M.opens <= M.par + 1 ? 20 : 10, 'find');
    M.phase = 'fix'; M.emit({ k: 'found', kind }); return 'ok';
  };
  M.fix = (how) => { if (M.phase !== 'fix') return null; const ok = (how === 'sweep') === (kind === 'block'); if (!ok) { M.fixErr++; M.emit({ k: 'stillBad' }); return 'wrong'; } M.add(M.fixErr ? 20 : 40, 'fix'); M.emit({ k: 'flows' }); return M.finish(); };
  return M;
}
