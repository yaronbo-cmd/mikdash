/* ── build 160 ── h160/m-nerot.js — station 12 "הטבת הנרות" (spec §3.12; wave 4 nusach 1 §ג + nusach 2 fix 2: THREE CONTINUOUS PASSES
 * over the five lamps, feedback per lamp; tools 9.2/9.2). Pure.
 * Tamid 3:9 ✓ ("מטיב חמש נרות"), 6:1 ✓ (the two others after the ketoret); Rambam Temidin 3:12–14 ✓ (the western lamp: if it went out,
 * it is lit from the outer altar; a lit lamp is cleaned and refilled; the oil a half log a lamp).
 *  · LEVEL A: the five lamps (indices 2..6) in three passes: CLEAN (the old wick and the ash out), WICK (a new wick, its tip trimmed),
 *    OIL (pour to the line). Each pass is ONE stroke over the five (Cut the Rope / Flow: one gesture through a row); the finger dwells on
 *    a lamp until it rings; lifting mid-pass is no fault (the pass goes on), it only loses the "golden pour". The wick pass goes THROUGH
 *    each lamp's centre (nusach 2): off the centre = a crooked wick that is seen.
 *  · LEVEL B: first the PLAN: each of the seven lamps is marked "now", "later" (after the ketoret) or "altar" (gone out: lit from the
 *    outer altar). The western lamp (index 1) burns on when it is lit (Rambam 3:12) → "later"; out → "altar".
 *  · LEVEL C: after the passes, "AFTER THE KETORET": the two others (0, 1), the wick trimmed and the cold oil poured slower.
 * The oil's line is 1.0; over 1.25 it spills (a spot on the gold). SCORE: per pass 40/20/10, the plan 40 (B–C), the late lamps 40 (C). */
import { base } from './m-common.js';
export const NR = Object.freeze({ FIVE: [2, 3, 4, 5, 6], DWELL: 0.35, RATE: 1.6, LINE: 1.0, TOL: 0.12, SPILL: 1.25, PASSES: ['clean', 'wick', 'oil'] });
/** the seven lamps this morning: which went out in the night (the western lamp lit at B on even visits, out on odd) */
export function lampsFor(lv, n) {
  const L = Array.from({ length: 7 }, (_, i) => ({ i, lit: true, clean: false, wick: false, oil: 0 }));
  if (lv >= 2) { L[1].lit = n % 2 === 0; L[(n % 5) + 2].lit = false; }
  return L;
}
/** the right mark of a lamp at the plan (B–C) */
export function markOf(L, i) { if (i >= 2) return 'now'; if (i === 0) return 'later'; return L[1].lit ? 'later' : 'altar'; }
export function makeNerot(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0;
  const lamps = lampsFor(lv, n);
  const M = base(o, { phase: lv >= 2 ? 'plan' : 'clean', lamps, marks: {}, planErr: 0, pi: 0, dwell: {}, lifts: 0, cur: null, spills: 0, oilErr: [], late: lv === 3 ? [0, 1] : [], lateDone: [] });
  M.max = o.scoreless ? 0 : 3 * 40 + (lv >= 2 ? 40 : 0) + (lv === 3 ? 40 : 0);
  /** the plan (B–C): mark one lamp */
  M.mark = (i, m) => {
    if (M.phase !== 'plan' || i < 0 || i > 6) return null;
    M.marks[i] = m; const ok = markOf(M.lamps, i) === m; if (!ok) M.planErr++;
    M.emit({ k: 'mark', i, m, ok });
    if (Object.keys(M.marks).length >= 7) { M.add(M.planErr === 0 ? 40 : M.planErr === 1 ? 20 : 10, 'plan'); M.phase = 'clean'; M.emit({ k: 'pass', p: 'clean' }); }
    return ok ? 'ok' : 'wrong';
  };
  M.pass = () => (M.phase === 'late' ? M.lateStep() : M.phase);
  const todo = () => (M.phase === 'late' ? M.late : NR.FIVE);
  const doneIn = (L, p) => (p === 'clean' ? L.clean : p === 'wick' ? L.wick : L.oilDone);
  /** the finger is over lamp i for dt seconds (during a pass); returns the lamp's state word */
  M.over = (i, dt, off = 0) => {
    const p = M.phase === 'late' ? M.lateStep() : M.phase;
    if (!NR.PASSES.includes(p) || !todo().includes(i)) { M.cur = null; return null; }
    const L = M.lamps[i]; M.cur = i;
    if (p === 'oil') {
      if (L.oilDone) return 'full';
      L.oil += dt * NR.RATE * (M.phase === 'late' ? 0.5 : 1);
      if (L.oil > NR.SPILL) { L.oil = NR.LINE; L.oilDone = true; M.spills++; M.oilErr.push(i); M.emit({ k: 'spill', i }); M.next(p); return 'spill'; }
      return L.oil >= NR.LINE - NR.TOL ? 'line' : 'pour';
    }
    if (doneIn(L, p)) return 'done';
    M.dwell[i] = (M.dwell[i] || 0) + dt;
    if (M.dwell[i] >= NR.DWELL * (M.phase === 'late' && p === 'wick' ? 1.6 : 1)) { if (p === 'clean') L.clean = true; else { L.wick = true; if (off > 0.45) { L.crooked = true; M.crooked = (M.crooked | 0) + 1; M.emit({ k: 'crooked', i }); } } M.dwell[i] = 0; M.emit({ k: 'ring', i, p }); M.next(p); return 'ring'; }
    return 'work';
  };
  /** the finger leaves lamp i (an oil lamp is graded when the finger leaves it) */
  M.leave = (i) => {
    const p = M.phase === 'late' ? M.lateStep() : M.phase;
    if (p !== 'oil' || i == null) return null;
    const L = M.lamps[i]; if (!L || L.oilDone || L.oil <= 0) return null;
    if (Math.abs(L.oil - NR.LINE) <= NR.TOL) { L.oilDone = true; M.emit({ k: 'ring', i, p }); M.next(p); return 'ok'; }
    if (L.oil > NR.LINE + NR.TOL) { L.oilDone = true; M.oilErr.push(i); M.emit({ k: 'over', i }); M.next(p); return 'over'; }
    return 'short';
  };
  /** the finger lifts off the screen mid-pass: no fault, only the golden pour is lost */
  M.lift = () => { if (NR.PASSES.includes(M.phase) || M.phase === 'late') { M.lifts++; M.leave(M.cur); M.cur = null; } };
  M.lateStep = () => { const L = M.late.map((i) => M.lamps[i]); return L.every((q) => q.clean) ? (L.every((q) => q.wick) ? 'oil' : 'wick') : 'clean'; };
  M.liftsAt = {};
  M.next = (p) => {
    if (M.phase === 'late') {
      if (M.late.every((i) => M.lamps[i].oilDone)) { const err = M.late.filter((i) => M.oilErr.includes(i)).length; M.add(err === 0 ? 40 : 20, 'late'); M.emit({ k: 'evening' }); return M.finish(); }
      return null;
    }
    if (!NR.FIVE.every((i) => doneIn(M.lamps[i], p))) return null;
    const lifts = M.lifts - (M.liftsAt.base || 0); M.liftsAt.base = M.lifts;
    let k = 40; if (p === 'oil') { const e = NR.FIVE.filter((i) => M.oilErr.includes(i)).length; k = e === 0 ? 40 : e <= 1 ? 20 : 10; if (e === 0 && lifts === 0) M.emit({ k: 'golden' }); } else if (lifts > 2 || (p === 'wick' && NR.FIVE.some((i) => M.lamps[i].crooked))) k = 20;
    M.add(k, p);
    M.emit({ k: 'passDone', p });
    const ix = NR.PASSES.indexOf(p);
    if (ix < 2) { M.phase = NR.PASSES[ix + 1]; M.emit({ k: 'pass', p: M.phase }); return M.phase; }
    if (lv === 3) { M.phase = 'late'; M.emit({ k: 'ketoret' }); return 'late'; }
    return M.finish();
  };
  M.out = () => ({ lamps: M.lamps.map((L) => (L.oilDone ? 1 : 0)) });
  return M;
}
