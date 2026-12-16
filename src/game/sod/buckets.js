/* ── s173b (build 173, stage 2: part 6) ── sod/buckets.js — pure: the bucket chain of summer 1981 (spec sod-haaron §11 "קטע 2",
 * §4 "מצב דליים", §14). Each bucket: fill → ready → hand-over → the next. The fill rises while the right thumb holds the water and
 * stops when it lifts; the hand of the next worker moves in a cycle (reaching 0.5 s, open and waiting, going back 0.4 s); a
 * horizontal left swipe toward it hands the bucket over: open = exact (the streak grows), still reaching = early (a little water
 * spills, one grade down, handed at once), gone back = late (the bucket waits for the next open hand, the streak resets, no grade
 * lost). A swipe whose end is faster than the threshold sloshes: one grade down. The grade is fixed once, when the hand takes it.
 * Level 3: the worker changes his cycle once by 30%, and shows it 0.6 s before (the shoulder drops, a small step). No clock.
 * ── /s173b ── */

export const BCAL = {
  counts: [5, 7, 9],                 // buckets per level: accuracy / streak / adapting
  fillT: [1.6, 1.3, 1.1],            // s from empty to the line (80%), per level (opening values)
  line: 0.8, ready: 0.55, low: 0.75, high: 0.90, top: 0.95,   // ⚑ review round 1 (both tools): 75–90 = 40, 90–95 = 20, over 95/spilled = 10 (was 75–85 / over 85)
  ext: 0.5, open: [1.0, 0.85, 0.70], ret: 0.4,                 // ⚑ review round 1: the open hand 1.0 / 0.85 / 0.70 s (was 0.9 / 0.7 / 0.55)
  slosh: 1.6,                        // px/ms at a swipe's end
  swipe: 36,                         // px: 3 × the touch slop (§4)
  change: 0.3, tell: 0.6,
  pts: { full: 40, low: 20, over: 10 },
};
const DOWN = { 40: 20, 20: 10, 10: 10 };
export function gradeOf(fill, spilled, cal = BCAL) {
  if (spilled || fill >= cal.top) return cal.pts.over;
  if (fill >= cal.high) return cal.pts.low;
  if (fill >= cal.low) return cal.pts.full;
  if (fill >= cal.ready) return cal.pts.low;
  return 0;
}
export const GRADE_NAME = { 40: 'בקו', 20: 'חסר', 10: 'גלש' };

/** one level of the chain. rnd: a function 0 … 1 (tests pass a fixed one) */
export function createChain(level, { cal = BCAL, rnd = Math.random } = {}) {
  const L = Math.max(1, Math.min(3, level)) - 1;
  const C = {
    level: L + 1, total: cal.counts[L], idx: 0, fill: 0, spilled: false, filling: false, streak: 0, best: 0, grades: [],
    waiting: false,           // a late hand-over: the bucket waits for the next open hand
    hand: { phase: 'ret', t: cal.ret, k: 1, rest: 0 },   // starts as if just back: the first reach comes at once
    changeAt: L === 2 ? 3 + Math.floor(rnd() * 3) : -1, changed: false, changeK: rnd() < 0.5 ? 1 - cal.change : 1 + cal.change, telling: 0,
    done: false, perfect: false, events: [],
  };
  const dur = (ph) => (ph === 'ext' ? cal.ext : ph === 'open' ? cal.open[L] : cal.ret) * C.hand.k;
  function handTo(ph) { C.hand.phase = ph; C.hand.t = 0; C.events.push({ ev: 'hand', ph }); }
  function take(how) {
    let g = gradeOf(C.fill, C.spilled, cal);
    if (how === 'early') g = DOWN[g];
    if (C.slosh) g = DOWN[g];
    C.grades.push(g); C.events.push({ ev: 'taken', grade: g, how, slosh: !!C.slosh, idx: C.idx });
    C.idx++; C.fill = 0; C.spilled = false; C.waiting = false; C.slosh = false;
    if (C.idx >= C.total) { C.done = true; C.perfect = C.grades.every((q) => q === cal.pts.full); C.events.push({ ev: 'levelDone', grades: C.grades.slice(), perfect: C.perfect, sum: C.sum }); }
  }
  Object.defineProperty(C, 'sum', { get: () => C.grades.reduce((a, b) => a + b, 0) });
  Object.defineProperty(C, 'readyNow', { get: () => C.fill >= cal.ready || C.spilled });
  /** a step: dt in s; filling = the right thumb holds the water */
  C.step = (dt, filling) => {
    C.events = [];
    if (C.done) return C.events;
    C.filling = !!filling && !C.waiting;
    if (C.filling) {
      C.fill += (cal.line / cal.fillT[L]) * dt;
      if (C.fill >= 1) { C.fill = 1; if (!C.spilled) { C.spilled = true; C.events.push({ ev: 'spill' }); } }
    }
    // the hand's cycle; level 3's one change, told 0.6 s before by the body (the hand rests that long)
    const h = C.hand; h.t += dt;
    if (C.telling > 0) { C.telling -= dt; if (C.telling <= 0) { C.hand.k = C.changeK; C.changed = true; handTo('ext'); } return C.events; }
    if (h.t >= dur(h.phase)) {
      if (h.phase === 'ext') handTo('open');
      else if (h.phase === 'open') handTo('ret');
      else {
        if (!C.changed && C.changeAt >= 0 && C.idx >= C.changeAt) { C.telling = cal.tell; C.events.push({ ev: 'tell', faster: C.changeK < 1 }); return C.events; }
        handTo('ext');
      }
      if (C.hand.phase === 'open' && C.waiting) take('late');
    }
    return C.events;
  };
  /** a left swipe toward the hand (dx px, end speed px/ms): 'notready' | 'exact' | 'early' | 'late' */
  C.swipe = (dx, endV) => {
    C.events = [];
    if (C.done || C.waiting) return null;
    if (Math.abs(dx) < cal.swipe) return null;
    if (!C.readyNow) { C.events.push({ ev: 'notready' }); return 'notready'; }
    C.slosh = endV > cal.slosh;
    if (C.slosh) C.events.push({ ev: 'slosh' });
    const ph = C.hand.phase;
    if (ph === 'open' && C.telling <= 0) { C.streak++; C.best = Math.max(C.best, C.streak); take('exact'); return 'exact'; }
    if (ph === 'ext' && C.telling <= 0) { take('early'); return 'early'; }
    C.streak = 0; C.waiting = true; C.events.push({ ev: 'late' }); return 'late';
  };
  return C;
}
