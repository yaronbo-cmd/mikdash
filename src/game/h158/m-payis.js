/* ── build 158 ── h158/m-payis.js — station 2 "תרגיל הפיס" in לשכת הגזית (spec §3.2; wave 2 nusach 2 §א + ChatGPT's condition 1). Pure.
 * Yoma 2:1 [ב] "מוציאין אצבע אחת או שתים, ואין מוציאין אגודל במקדש"; Rambam Temidin 4:3 [ב]: EVERY finger out is counted (one rule,
 * no contradiction); the memune says a number and starts from the kohen whose turban he took (Yoma 22a).
 *  · "PREDICT FIRST" (Burn the Rope's planning ahead, ChatGPT r1): the count does NOT run until the child has predicted — a touch on
 *    a kohen IS the prediction, then the count runs by itself (fast clicks, Wheel-of-Fortune style) and stops on the true one.
 *  · THE TOOL instead of mental arithmetic (Countlings / Brain Age "Head Count"): the right thumb slides along the circle from the
 *    starter; every finger it passes lights with a click and a small running number on the floor stone; a FULL LAP turns gold and its sum
 *    is cut in the floor's centre ("סיבוב = 13"). Level C: after one lap is seen, a tap on the centre SKIPS a whole lap (three taps).
 *  · TWO LOTS IN A ROW (levels B, C): the one chosen in the first lot steps out and the circle CLOSES; the child SEES the closed circle
 *    (ChatGPT's condition: shown after the first one leaves, before the second prediction) and predicts again. "חוזה כפול!" = both.
 *  · THE KOHANIM ARE ALIVE: between lots one kohen changes his hand (fixed by the visit: "לוח היום", no luck).
 *  · SCORE: 40 a right prediction; a wrong one = the count shows the true one, 10. Both right in a visit of two = +40. No timer. */
export const PAYIS = { LVN: { 1: 8, 2: 16, 3: 24 }, LOTS: { 1: 1, 2: 2, 3: 2 } };
const rng = (seed) => { let s = (seed * 9301 + 49297) % 233280 || 7; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
/** the visit's circle and numbers (fixed) */
export function circleFor(lv, n) {
  const N = PAYIS.LVN[lv] || 8, R = rng(lv * 101 + n * 17 + 3);
  const ring = Array.from({ length: N }, (_, i) => ({ id: 'k' + i, f: lv === 1 ? 1 : lv === 2 ? (R() < 0.4 ? 2 : 1) : (R() < 0.12 ? 3 : R() < 0.45 ? 2 : 1) }));
  const lap = ring.reduce((a, q) => a + q.f, 0);
  const K = [];
  for (let j = 0; j < PAYIS.LOTS[lv]; j++) {
    if (lv === 1) K.push(9 + Math.floor(R() * 12));          // 9..20: one lap and a bit
    else if (lv === 2) K.push(30 + Math.floor(R() * 31));     // 30..60: more than a lap
    else K.push(Math.max(lap * 3 + 1, 90 + Math.floor(R() * 111)));   // 90..200: whole laps, skipped
  }
  const start = (n * 3) % N;
  const change = lv >= 2 ? { at: (start + 5 + n) % N } : null;   // (between the lots: this kohen changes his hand)
  return { ring, K, start, change };
}
/** where a count of K from `start` stops (every finger counts) */
export function landOn(ring, start, K) {
  const N = ring.length; if (!N) return -1;
  const lap = ring.reduce((a, q) => a + q.f, 0); let k = ((K - 1) % lap) + 1, i = start;
  for (let guard = 0; guard < N * 2; guard++) { k -= ring[i].f; if (k <= 0) return i; i = (i + 1) % N; }
  return i;
}
export function makePayis(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const C = circleFor(lv, n);
  const M = {
    lv, n, events: [], pts: 0, done: false, phase: 'look', lot: 0, lots: C.K.length, K: C.K, ring: C.ring.map((q) => ({ ...q })), start: C.start, change: C.change,
    counted: 0, sum: 0, lapSum: 0, lapSeen: false, skips: 0, right: 0, chosen: [], preds: [], max: o.scoreless ? 0 : 40 * C.K.length + (C.K.length > 1 ? 40 : 0),
  };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { if (o.scoreless) return; M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  M.lap = () => M.ring.reduce((a, q) => a + q.f, 0);
  M.Know = () => M.K[M.lot];
  M.target = () => landOn(M.ring, M.start, M.Know());
  /** the tool: the thumb has slid over `j` kohanim from the starter (going round); the running sum and the lap */
  M.slide = (j) => {
    if (M.phase !== 'look') return M.sum;
    const N = M.ring.length; j = Math.max(0, Math.min(N, j | 0));
    if (j === M.counted) return M.sum;
    let s = 0; for (let i = 0; i < j; i++) s += M.ring[(M.start + i) % N].f;
    if (j > M.counted) emit({ k: 'tick', j, sum: s + M.skips * M.lap() });
    M.counted = j; M.sum = s;
    if (j === N && !M.lapSeen) { M.lapSeen = true; M.lapSum = s; emit({ k: 'lap', sum: s }); }
    return M.sum + M.skips * M.lap();
  };
  /** level C: skip a whole lap (after one lap was seen) */
  M.skip = () => { if (M.phase !== 'look' || lv < 3 || !M.lapSeen) return null; if ((M.skips + 1) * M.lap() >= M.Know()) return 'over'; M.skips++; emit({ k: 'skip', n: M.skips, sum: M.skips * M.lap() }); return M.skips; };
  /** the prediction: a touch on kohen i (index in the ring) */
  M.predict = (i) => {
    if (M.phase !== 'look' || M.done) return null;
    const t = M.target(), ok = i === t;
    M.preds.push({ i, ok });
    emit({ k: 'predict', i, ok, target: t });
    if (ok) { M.right++; add(40, 'predict'); } else add(10, 'predict');
    M.phase = 'count';
    return ok ? 'right' : 'wrong';
  };
  /** the count's animation has ended on the true one: he steps out; next lot or the end */
  M.counted_ = () => {
    if (M.phase !== 'count') return null;
    const t = M.target(), out = M.ring[t];
    M.chosen.push(out.id);
    emit({ k: 'chosen', i: t, id: out.id, lot: M.lot });
    M.lot++;
    if (M.lot >= M.lots) {
      if (M.lots > 1 && M.right === M.lots) { add(40, 'double'); emit({ k: 'double' }); }
      M.done = true; M.phase = 'end'; emit({ k: 'done' }); return 'done';
    }
    // he leaves the circle and it closes; the starter stays (if he was chosen, the next one starts); one kohen changes his hand
    const startId = M.ring[M.start].id;
    M.ring.splice(t, 1);
    let s = M.ring.findIndex((q) => q.id === startId); if (s < 0) s = t % M.ring.length; M.start = s;
    if (M.change) { const c = M.change.at % M.ring.length; M.ring[c].f = M.ring[c].f === 1 ? 2 : 1; emit({ k: 'change', i: c, f: M.ring[c].f }); }
    M.counted = 0; M.sum = 0; M.lapSeen = false; M.skips = 0;
    M.phase = 'look'; emit({ k: 'closed', n: M.ring.length });
    return 'next';
  };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1;
    const stars = share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.max > 0 && M.right === M.lots, dmg: { light: 0, medium: 0 }, out: { chosen: M.chosen.slice(), right: M.right } };
  };
  M.snapshot = () => (M.lot > 0 && M.phase === 'look' ? { lot: M.lot, ring: M.ring, start: M.start, pts: M.pts, right: M.right, chosen: M.chosen } : null);
  M.restore = (d) => { if (!d) return; M.lot = d.lot | 0; M.ring = d.ring; M.start = d.start | 0; M.pts = d.pts | 0; M.right = d.right | 0; M.chosen = d.chosen || []; };
  return M;
}
