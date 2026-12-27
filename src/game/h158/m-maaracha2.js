/* ── build 158 ── h158/m-maaracha2.js — station 8 "המערכה השנייה והצתת האש" (spec §3.8; wave 2 nusach 2 §ג + ChatGPT's condition 2,
 * tools 9.1/9.1). Pure.
 * Tamid 2:5 ✓: "בררו משם עצי תאנה יפים, לסדר מערכה שנייה לקטורת... בעומד חמש סאין גחלים, ובשבת בעומד שמנה סאין גחלים"; "והציתו
 * האור בשתיהן". Rambam Temidin 6:1 ✓: the two logs "להרבות האש" on the great pyre.
 *  · THE CHOICE BY EYE: a mixed heap; only "beautiful fig wood" (smooth bark, no crack). The lens shows the crack. A wrong log = the
 *    memune hands it back ("פסול" mark, no damage).
 *  · THE SE'AH AS A VOLUME PUZZLE (Tetris, ChatGPT r1): the logs come in three fixed thicknesses (1, 2, 3 = how many se'ah of coals
 *    each gives, seen by its thickness). The se'ah — a real vessel standing by the pyre, never a floating gauge — fills to its LINE
 *    exactly or not: over = the coals spill over the line (seen); under = the line is not reached. No rounding. A log can be taken off.
 *    Level A: 3 se'ah, fig only · B: 5, a mixed heap · C (Shabbat on the day's board): 8, the frankincense dishes' pyre.
 *  · THE TWO LOGS on the great pyre: two drags, the flame leaps.
 *  · THE LIGHTING WITH "PASSING LINKS" (Burn the Rope, Gemini r1): the logs the child laid in the small pyre, in the order laid, are the
 *    flame's road; between two logs a GAP that leans the way the next log lies (left / right / straight). The left thumb tilts the
 *    view (−1..1); at a gap the flame jumps only when the tilt is the gap's way. A wrong tilt = the flame WAITS and flickers, pointing
 *    where to tilt (ChatGPT's condition 2) — it never goes out, no time. After the last log, one more lean east: the great pyre takes.
 *  · SCORE: the heap + the se'ah 40 (no wrong log, no overfill) / 20 (one) / 10; the two logs 40; the lighting 40 (no wrong lean) /
 *    20 (≤ 2) / 10. The coals collected into the se'ah after the lighting are the material result. */
export const M2 = { SLOTS: 5, TARGET: { 1: 3, 2: 5, 3: 8 }, LEAN: 0.35, STRAIGHT: 0.3, JUMP: 0.55 };
/** the heap by level and visit (fixed). thick 1..3; w: wood; crack: a flaw only the lens shows */
export function heapFor(lv, n) {
  const H = {
    1: [[3, 'teena'], [1, 'teena'], [2, 'teena'], [1, 'teena'], [2, 'teena']],
    2: [[2, 'teena'], [3, 'teena', 1], [1, 'teena'], [3, 'egoz'], [2, 'teena'], [2, 'zayit'], [1, 'teena'], [3, 'teena']],
    3: [[3, 'teena'], [2, 'teena'], [3, 'teena', 1], [1, 'teena'], [2, 'gefen'], [3, 'teena'], [2, 'teena', 1], [1, 'teena'], [2, 'teena']],
  }[lv] || [];
  const k = H.length, off = n % Math.max(1, k);
  return H.map((_, i) => H[(i + off) % k]).map(([t, w, crack], i) => ({ id: 'L' + i, thick: t, w, crack: !!crack }));
}
export const isGood = (q) => q && q.w === 'teena' && !q.crack;
export function makeMaaracha2(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const M = {
    lv, n, events: [], pts: 0, done: false, phase: 'build', heap: heapFor(lv, n), laid: [], target: M2.TARGET[lv], pasul: 0, over: 0,
    big: 0, path: [], at: 0, tilt: 0, wrong: 0, wait: false, coals: 0, prog: 0, max: o.scoreless ? 0 : 120,
  };
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { if (o.scoreless) return; M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  M.fill = () => M.laid.reduce((a, q) => a + q.thick, 0);
  M.free = () => { const used = new Set(M.laid.map((q) => q.slot)); return Array.from({ length: M2.SLOTS }, (_, i) => i).filter((i) => !used.has(i)); };
  /** lay log `id` into slot s of the small pyre */
  const full = () => { emit({ k: 'exact' }); add(M.pasul + M.over === 0 ? 40 : M.pasul + M.over === 1 ? 20 : 10, 'seah'); M.phase = 'two'; };
  M.lay = (id, s) => {
    if (M.phase !== 'build') return null;
    const q = M.heap.find((h) => h.id === id); if (!q || q.used) return null;
    if (!isGood(q)) { M.pasul++; q.out = true; q.used = true; emit({ k: 'pasul', id, why: q.w !== 'teena' ? 'wood' : 'crack' }); return 'pasul'; }
    if (s == null || M.laid.some((l) => l.slot === s)) s = M.free()[0];
    if (s == null) return 'full';
    q.used = true; M.laid.push({ id, thick: q.thick, slot: s });
    const f = M.fill();
    emit({ k: 'laid', id, slot: s, fill: f, over: f > M.target });
    if (f > M.target) { M.over++; emit({ k: 'overflow', fill: f }); }
    if (f === M.target) full();
    return f === M.target ? 'exact' : f > M.target ? 'over' : 'ok';
  };
  M.take = (id) => { if (M.phase !== 'build') return null; const i = M.laid.findIndex((l) => l.id === id); if (i < 0) return null; const [l] = M.laid.splice(i, 1); const q = M.heap.find((h) => h.id === l.id); if (q) q.used = false; emit({ k: 'taken', id, fill: M.fill() }); if (M.fill() === M.target) full(); return 'taken'; };   // (27.12: taking the one too many away is also "exactly")
  /** the two logs on the great pyre */
  M.two = () => { if (M.phase !== 'two') return null; M.big++; emit({ k: 'big', n: M.big }); if (M.big >= 2) { add(40, 'two'); M.phase = 'light'; M.path = M.laid.map((l) => l.slot); M.at = 0; emit({ k: 'lightStart' }); } return M.big; };
  /** the way the flame must lean at gap i (between log i and i+1; the last gap = east, to the great pyre) */
  M.gapWay = (i) => { if (i >= M.path.length - 1) return 1; const d = M.path[i + 1] - M.path[i]; return d > 0 ? 1 : d < 0 ? -1 : 0; };
  const ok = (way, t) => (way > 0 ? t > M2.LEAN : way < 0 ? t < -M2.LEAN : Math.abs(t) < M2.STRAIGHT);
  /** the left thumb's tilt, and the flame's time */
  M.lean = (t, dt) => {
    if (M.phase !== 'light') return;
    M.tilt = Math.max(-1, Math.min(1, t));
    const way = M.gapWay(M.at), good = ok(way, M.tilt);
    if (!good) {
      if (!M.wait) { M.wait = true; emit({ k: 'wait', gap: M.at, way }); }
      if (Math.abs(M.tilt) > M2.LEAN && Math.sign(M.tilt) !== way && !M.wrongNow) { M.wrongNow = true; M.wrong++; emit({ k: 'wrongLean', gap: M.at }); }
      return;
    }
    M.wait = false; M.wrongNow = false;
    M.prog += dt / M2.JUMP;
    if (M.prog >= 1) {
      M.prog = 0; emit({ k: 'jump', gap: M.at, to: M.at + 1 });
      M.at++;
      if (M.at >= M.path.length) {
        add(M.wrong === 0 ? 40 : M.wrong <= 2 ? 20 : 10, 'light');
        M.coals = M.target; M.done = true; M.phase = 'end'; emit({ k: 'both' }); emit({ k: 'done' });
      }
    }
  };
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1;
    const stars = share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { coals: M.coals } };
  };
  M.snapshot = () => (M.phase === 'two' || M.phase === 'light' ? { phase: 'two', laid: M.laid, pts: M.pts, pasul: M.pasul, over: M.over } : null);
  M.restore = (d) => { if (!d) return; M.laid = d.laid || []; for (const l of M.laid) { const q = M.heap.find((h) => h.id === l.id); if (q) q.used = true; } M.pts = d.pts | 0; M.pasul = d.pasul | 0; M.over = d.over | 0; M.phase = 'two'; };
  return M;
}
