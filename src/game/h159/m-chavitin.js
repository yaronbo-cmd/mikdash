/* ── build 159 ── h159/m-chavitin.js — station 3 "עשיית החביתין" (spec §3.3; wave 3 nusach 1 §א, tools 9.2/9.2). Pure.
 * Rambam Maaseh HaKorbanot 13:2–4 [ב]: the fine flour is mixed with oil and scalded in boiling water; twelve cakes from the tenth; each
 * cake halved: twelve halves in the morning and twelve in the evening. Tamid 1:3 ✓ ("הגיעו למקום עושה חביתין").
 *  · THE DOUGH THAT TALKS (Cooking Mama + Good Pizza, Great Pizza): LEFT pours oil (then the boiling water) by tilting; RIGHT stirs in
 *    circles. The dough's texture is the gauge: grainy → sticky → smooth and shining. Too little = cracks; too much = a puddle aside.
 *  · THE DIVISION IN ONE DECISION (Slice It!): one cut into halves (where), then one comb drag over each half (its width): six equal from
 *    each half when the comb's six teeth span the half exactly. The weight is read from each cake's height beside its neighbour.
 *  · THE SHAPING in rows of six: both thumbs roll together; a row rubbed too fast cracks (the crack shows in the frying too).
 *  · THE FRYING (Cook, Serve, Delicious!): six cakes in the pan; the centre browns fast, the rim slowly; the child moves cakes between
 *    centre and rim so all reach gold together, and flips each at gold. No burning from waiting: at brown the cake stops and the kohen
 *    lifts it (10).
 *  · LEVEL C: every cake halved; two trays of twelve (morning / evening) — the child sees at once what is missing (ChatGPT r1).
 * SCORE: the dough 40/20/10; the division 40 (≤ 5 %) / 20 (≤ 12 %) / 10; each row 40 / 20 (cracked); each flip 40 (gold) / 20 / 10;
 * level C the trays 40. */
export const CH = { OIL: [0.42, 0.62], WATER: [0.4, 0.6], STIR: 1, FAST: 900, GOLD: [0.85, 1.12], OK: [0.7, 1.3], STOP: 1.45, HOLD: 1.0, CENTRE: 1, RIM: 0.55, ROLL: 1 };
export function makeChavitin(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const rows = lv === 1 ? 1 : 2;
  const M = {
    lv, n, events: [], pts: 0, done: false, phase: 'oil', oil: 0, water: 0, stir: 0, cut: null, combs: [], weights: [], rowsDone: [], roll: Array(rows).fill(0), cracked: Array(rows).fill(false),
    batch: 0, cakes: [], flips: 0, trays: { boker: 0, erev: 0 }, halves: 0, max: 0, feat: false,
  };
  M.max = 40 + (lv >= 2 ? 40 : 0) + rows * 40 + rows * 12 * 40 + (lv === 3 ? 40 : 0);   // (each cake: its flip and its lift)
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  /** the dough's look now: 'grain' | 'sticky' | 'smooth' | 'cracks' | 'puddle' */
  M.texture = () => {
    const liq = M.phase === 'oil' ? M.oil : M.water, band = M.phase === 'oil' ? CH.OIL : CH.WATER;
    if (liq > band[1]) return 'puddle';
    if (M.stir < 0.35) return 'grain';
    if (liq < band[0]) return M.stir >= CH.STIR ? 'cracks' : 'grain';
    return M.stir >= CH.STIR ? 'smooth' : 'sticky';
  };
  M.pour = (amt) => { if (M.phase !== 'oil' && M.phase !== 'water') return; if (M.phase === 'oil') M.oil = Math.min(1, M.oil + amt); else M.water = Math.min(1, M.water + amt); };
  M.stirBy = (d) => {
    if (M.phase !== 'oil' && M.phase !== 'water') return;
    const liq = M.phase === 'oil' ? M.oil : M.water; if (liq < 0.08) return;
    const before = M.stir; M.stir = Math.min(1.2, M.stir + d);
    if (before < CH.STIR && M.stir >= CH.STIR) {
      if (M.phase === 'oil') { emit({ k: 'oiled', tex: M.texture() }); M.phase = 'water'; M.stir = 0; return; }
      const a = inBand(M.oil, CH.OIL), b = inBand(M.water, CH.WATER);
      add(a && b ? 40 : a || b ? 20 : 10, 'dough'); emit({ k: 'dough', shine: a && b, tex: M.texture() });
      M.phase = lv === 1 ? 'shape' : 'cut';
      if (lv === 1) M.weights = Array(6).fill(1 / 6);
    }
  };
  // the division (levels B and C): the halving cut at u (0..1 along the round dough), then each half's comb (its width as a share of 1)
  M.halve = (u) => { if (M.phase !== 'cut') return; M.cut = Math.max(0.2, Math.min(0.8, u)); emit({ k: 'halved', u: M.cut }); M.phase = 'comb'; };
  M.comb = (w) => {
    if (M.phase !== 'comb') return;
    const half = M.combs.length === 0 ? M.cut : 1 - M.cut; M.combs.push(w);
    // six teeth of width w/6 over a half: the first five pieces are w/6 each, the sixth takes the rest of the half
    const piece = Math.min(w, half) / 6, list = [piece, piece, piece, piece, piece, Math.max(0.002, half - piece * 5)];
    M.weights.push(...list);
    emit({ k: 'combed', i: M.combs.length - 1 });
    if (M.combs.length === 2) {
      const mean = 1 / 12, dev = Math.max(...M.weights.map((q) => Math.abs(q - mean) / mean));
      M.dev = dev; add(dev <= 0.05 ? 40 : dev <= 0.12 ? 20 : 10, 'divide'); if (dev <= 0.05) M.feat = true;
      emit({ k: 'divided', dev }); M.phase = 'shape';
    }
  };
  /** both thumbs roll a row: d = the rub's length (share), v = its speed in dp/s */
  M.rollRow = (r, d, v) => {
    if (M.phase !== 'shape' || r !== M.rowsDone.length) return;
    if (v > CH.FAST && !M.cracked[r]) { M.cracked[r] = true; emit({ k: 'crack', r }); }
    M.roll[r] = Math.min(1, M.roll[r] + d);
    if (M.roll[r] >= CH.ROLL) {
      M.rowsDone.push(r); add(M.cracked[r] ? 20 : 40, 'row'); emit({ k: 'row', r, cracked: M.cracked[r] });
      if (M.rowsDone.length === rows) { M.phase = 'fry'; M.batch = 0; M.loadPan(); }
    }
  };
  M.loadPan = () => { M.cakes = Array.from({ length: 6 }, (_, i) => ({ i, spot: i < 2 ? 'centre' : 'rim', c: 0, side: 0, out: false, crack: !!M.cracked[M.batch] })); emit({ k: 'pan', batch: M.batch }); };
  M.move = (i, spot) => { const c = M.cakes[i]; if (!c || c.out || M.phase !== 'fry') return; c.spot = spot; };
  M.centreCount = () => M.cakes.filter((c) => !c.out && c.spot === 'centre').length;
  M.time = (dt) => {
    if (M.phase !== 'fry') return;
    for (const c of M.cakes) {
      if (c.out) continue;
      const crowd = M.centreCount() > 3 && c.spot === 'centre' ? 0.75 : 1;   // (a crowded centre cools: three is its room)
      c.c += dt * 0.12 * (c.spot === 'centre' ? CH.CENTRE : CH.RIM) * crowd;
      if (c.c >= CH.HOLD) c.c = CH.HOLD;   // (rule 67 r1, ChatGPT: no burning while waiting) a cake that reached gold stays gold and waits
    }
  };
  function flipOrLift(c, late) {
    const g = late ? 10 : inBand(c.c, CH.GOLD) ? 40 : inBand(c.c, CH.OK) ? 20 : 10;
    add(g, 'flip'); M.flips++; emit({ k: late ? 'lifted' : 'flip', i: c.i, g, side: c.side });
    if (c.side === 0) { c.side = 1; c.c = 0; } else { c.out = true; emit({ k: 'out', i: c.i }); }
    if (M.cakes.every((q) => q.out)) {
      M.batch++;
      if (M.batch < rows) M.loadPan();
      else if (lv === 3) { M.phase = 'split'; emit({ k: 'split' }); }
      else finish();
    }
  }
  M.flip = (i) => { const c = M.cakes[i]; if (!c || c.out || M.phase !== 'fry') return null; if (c.c < 0.45) return 'raw'; flipOrLift(c, false); return 'flip'; };
  // level C: each tap halves a cake: one half to the morning tray, the other to the evening's — the trays show what is missing
  M.halfTo = (tray) => {
    if (M.phase !== 'split') return;
    if (M.trays[tray] >= 12) { emit({ k: 'trayFull', tray }); return; }
    M.trays[tray]++; M.halves++; emit({ k: 'half', tray });
    if (M.trays.boker === 12 && M.trays.erev === 12) { add(40, 'trays'); finish(); }
  };
  function finish() { M.done = true; M.phase = 'end'; emit({ k: 'gold' }); emit({ k: 'done' }); }
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1, stars = share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { even: M.dev != null && M.dev <= 0.05, feat: M.feat && M.pts >= M.max * 0.8 } };
  };
  M.snapshot = () => (M.phase === 'shape' || M.phase === 'fry' && M.cakes.every((c) => c.c === 0) ? { phase: M.phase, pts: M.pts, weights: M.weights, rowsDone: M.rowsDone, cracked: M.cracked, batch: M.batch, dev: M.dev } : null);
  M.restore = (d) => { if (!d) return; Object.assign(M, { phase: d.phase, pts: d.pts | 0, weights: d.weights || [], rowsDone: d.rowsDone || [], cracked: d.cracked || M.cracked, batch: d.batch | 0, dev: d.dev }); if (M.phase === 'fry') M.loadPan(); };
  return M;
}
const inBand = (v, b) => v >= b[0] && v <= b[1];
