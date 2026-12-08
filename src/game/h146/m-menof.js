/* ── build 146 ── h146/m-menof.js — minigame 1 "מורידים את הענק" (docs/specs/shlav-02-he.md v5 §3.1), the rules. Pure.
 * Units: cm along the wall (x; 0 = the stone's gold mark), amot up (h: the stone's bed over its seat), seconds.
 *  · THE PENDULUM: a real pendulum with a moving point of suspension (the hook under the crane's arm): x'' = −ω²(x − hook) − 2λ(x' − hook'),
 *    its period from the rope drawn (2.3 s at the lower key stone, 2.0 the middle, 1.7 the upper; the weight does not change it), its
 *    natural damping per cycle 15 % (A) · 8 % (B) · 4 % (C) (balance values).
 *  · LEFT, the guide handle (travel 160 dp, 80 a side): within 64 dp of its centre it SETS the hook (1 dp = 0.5 cm, smoothed 80 ms);
 *    beyond 64 the arm drives on to that side, from 0 at 64 dp to an amah a second (48 cm/s) at 80 — no jump between the zones; the
 *    centre travels with the arm; a finger that lets go leaves the hook where it is.
 *  · RIGHT, the winch rope: down = the stone goes down, 0 at the dead zone's edge (24 dp) to 1.2 amot/s at 160 dp; up = up, to 0.3 a/s.
 *    Letting go = the brake (the pawl falls): the stone hangs.
 *  · TWO BEATS (the crane operator's trick, Schlamminger et al., AJP 2022): at an end of the swing move the hook toward the stone by about
 *    half the swing — the swing halves; at the next end again, the other way — it closes. A beat is graded by its time to the nearest end:
 *    within 0.4 s excellent (gold spark; 0.25 before the rule-67 review), within 0.65 good (white spark), else nothing (no failure). Every end flashes the shadow's rim.
 *  · A STONE (§3.1 "ניקוד לאבן"), at the touch: 40 = off its mark ≤ 1 cm, touching ≤ 0.15 a/s, and from level B every beat excellent
 *    (and at least TWO — the two-beat trick, rule-67 review 3.12; waiting gives at most 20); 20 = ≤ 3 cm and ≤ 0.4 a/s, or good beats, or waiting; 10 = laid with no damage.
 *    DAMAGE (medium): a touch faster than 0.4 a/s cracks a corner; level C: a swing wider than the gap (2 cm a side) in the last half amah
 *    rubs the neighbour (its corner breaks). The stone stays, at most 10.
 *  · LEVELS: A three stones of 2 t, each already hanging over its seat, a swing of 10–15 cm that almost stops by itself, no beats;
 *    B three of 3 t, fetched from the heap 4 amot away (the loops already on the bosses: drive over it, it lifts by itself, drive back —
 *    the child makes the swing himself), a swing of up to 40 cm; C (stretches 4, 6, 8) two of 5 t: the first by one neighbour onto a
 *    course set back 3–5 cm (its mark set back), the second into the gap between two, 2 cm a side — in with no swing, straight down. */
export const MENOF = {
  T: [2.3, 2.0, 1.7], damp: { 1: 0.15, 2: 0.08, 3: 0.04 }, cmPerDp: 0.5, posDp: 64, maxDp: 80, armV: 48, smooth: 0.08,
  down: { dead: 24, full: 160, v: 1.2 }, up: { v: 0.3 }, win: { gold: 0.4, good: 0.65 }, soft: 0.15, hard: 0.4, dev: { gold: 1, good: 3 },
  heap: 192, start: { 1: 3.2, 2: 4.2, 3: 4.6 }, lift: 0.9, beatCm: 4, gap: 2, setback: 4, rub: 0.5, swingA: [12, 15, 10], kick: 14,
};
const sgn = (v) => (v < 0 ? -1 : 1);
/** one crane visit. o: { lv, n (stones: 3, or 2 at level C / a corner), T (periods by stone), wt (tons by stone), one (a single stone: the
 *  rain's re-seat, the closing stone), gap (cm a side for a gap stone), from: 'heap' | 'over' } */
export function makeMenof(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n || (lv === 3 ? 2 : 3);
  const Ts = o.T || (n === 2 ? [MENOF.T[0], MENOF.T[2]] : n === 1 ? [MENOF.T[1]] : MENOF.T);
  const M = {
    lv, n, i: 0, events: [], t: 0, phase: 'hang', x: 0, v: 0, hook: 0, hookV: 0, base: 0, want: 0, dx: 0, ropeDy: 0, h: 0,
    stones: [], beats: [], ends: [], lastEnd: -9, endSide: 0, pend: [], pts: 0, max: n * 40, dmg: { medium: 0, severe: 0 }, done: false, wait: 0, held: true,
    fetch: false, lifted: true, rising: 0, maxSwing: 0, arrow: null, firstB: !!o.firstB,
  };
  const emit = (e) => { M.events.push(e); return e; };
  const fromHeap = () => (o.from ? o.from === 'heap' : lv >= 2);
  M.gapOf = (i) => (o.gap != null && (o.gapAt == null || o.gapAt === i) ? o.gap : lv === 3 && i === 1 ? MENOF.gap : null);
  M.markOf = (i) => (lv === 3 && i === 0 && o.setback !== false ? 0 : 0);
  function begin(i) {
    M.i = i; M.T = Ts[i] || 2; M.w = (2 * Math.PI) / M.T; M.lam = -Math.log(1 - (MENOF.damp[lv] || 0.1)) / M.T;
    M.beatsNow = []; M.rubbed = false; M.wait = 0; M.lowered = 0;
    if (fromHeap()) { M.fetch = true; M.lifted = false; M.x = M.hook; M.v = 0; M.h = 1.2; M.phase = 'fetch'; }
    else { M.fetch = false; M.lifted = true; const A = o.swing != null ? o.swing : MENOF.swingA[i % 3]; M.hook = M.base = 0; M.x = A; M.v = 0; M.h = MENOF.start[lv] || 3.2; M.phase = 'hang'; }
    emit({ k: 'stone', i });
  }
  /** the handle: dx in dp from its centre (−80 … 80); null = the finger let go */
  M.handle = (dx) => {
    if (dx == null) { M.base = M.base + M.dx * MENOF.cmPerDp; M.dx = 0; M.held = false; return; }
    M.held = true; M.dx = Math.max(-MENOF.maxDp, Math.min(MENOF.maxDp, dx));
  };
  /** the rope: dy in dp (+ down); null = let go (the brake) */
  M.rope = (dy) => { M.ropeDy = dy == null ? 0 : dy; if (dy == null) emit({ k: 'brake' }); };
  M.ropeV = () => { const d = M.ropeDy; if (d > MENOF.down.dead) return -Math.min(1, (d - MENOF.down.dead) / (MENOF.down.full - MENOF.down.dead)) * MENOF.down.v; if (d < -MENOF.down.dead) return Math.min(1, (-d - MENOF.down.dead) / (MENOF.down.full - MENOF.down.dead)) * MENOF.up.v; return 0; };
  M.swing = () => Math.hypot(M.x - M.hook, M.v / (M.w || 1));   // the swing's amplitude (cm)
  /** the beat a perfect operator would give now: toward the stone, half the swing (the arrow of level B's first visit) */
  M.ideal = () => { const e = M.x - M.hook; if (Math.abs(e) <= 2) return 0; return M.beatsNow.filter((q) => q !== 'none').length % 2 ? e : e / 2; };   // (the first beat half the swing; the second the rest: the two cancel)
  M.step = (dt) => {
    if (M.done || M.phase === 'over') return;
    M.t += dt;
    // the arm: the handle's offset sets the hook (smoothed); beyond 64 dp the arm drives on
    const ax = Math.abs(M.dx);
    if (ax > MENOF.posDp) M.base += sgn(M.dx) * ((ax - MENOF.posDp) / (MENOF.maxDp - MENOF.posDp)) * MENOF.armV * dt;
    M.want = M.base + Math.max(-MENOF.posDp, Math.min(MENOF.posDp, M.dx)) * MENOF.cmPerDp;
    const k = 1 - Math.exp(-dt / MENOF.smooth), h0 = M.hook; M.hook += (M.want - M.hook) * k; const hv = (M.hook - h0) / Math.max(dt, 1e-4);
    // a beat: the hook moving by ≥ 4 cm within 0.3 s, once per move
    M.moveAcc = (M.moveAcc || 0) * Math.exp(-dt / 0.3) + Math.abs(M.hook - h0);
    if (M.phase !== 'fetch' && M.lifted && M.moveAcc >= MENOF.beatCm && !M.inMove) { M.inMove = true; beat(); }
    if (M.moveAcc < 1) M.inMove = false;
    if (M.phase === 'rise') { M.rising -= dt; if (M.rising <= 0) next(); return; }
    // the fetch (B, C): the loops wait on the heap's stone; the hook driven over it lifts it by itself
    if (M.phase === 'fetch') {
      M.x = M.hook; M.v = hv;
      if (Math.abs(M.hook - MENOF.heap) < 10) { M.phase = 'carry'; M.lifted = true; M.x = M.hook + MENOF.kick * (M.i % 2 ? -1 : 1); M.v = 0; emit({ k: 'lift' }); }
      return;
    }
    // the pendulum
    const e = M.x - M.hook, ve = M.v - hv;
    const a = -M.w * M.w * e - 2 * M.lam * ve;
    M.v += a * dt; M.x += M.v * dt;
    // the ends of the swing: the relative velocity changes sign
    const ve2 = M.v - hv;
    if (Math.abs(e) > 1.2 && sgn(ve) !== sgn(ve2) && M.t - M.lastEnd > M.T * 0.3) { M.lastEnd = M.t; M.ends.push(M.t); emit({ k: 'end', side: sgn(e) }); judgePending(); }
    for (const p of M.pend) if (!p.done && M.t - p.t > MENOF.win.good + 0.02) { p.done = true; p.grade = 'none'; M.beatsNow.push('none'); }
    M.pend = M.pend.filter((p) => !p.done);
    M.maxSwing = Math.max(M.maxSwing, M.swing());
    // the rope
    if (M.phase === 'hang' || M.phase === 'carry') {
      const rv = M.ropeV(); M.vDown = -rv;
      if (rv) M.h = Math.max(0, Math.min(6, M.h + rv * dt));
      if (rv < 0) M.lowered += -rv * dt; else if (!rv) M.wait += dt;
      // level C's gap: a swing wider than the gap in the last half amah rubs the neighbour
      const g = M.gapOf(M.i);
      if (g != null && !M.rubbed && M.h < MENOF.rub && rv < 0 && Math.abs(M.x - M.markX()) > g + 0.5) { M.rubbed = true; M.dmg.medium++; emit({ k: 'damage', level: 'medium', why: 'rub', i: M.i }); }
      if (M.h <= 0) touch(-rv);
    }
  };
  M.markX = () => (lv === 3 && M.i === 0 && o.setback !== false ? 0 : 0);
  function beat() {
    const d = M.ends.length ? M.t - M.ends[M.ends.length - 1] : 9;
    if (d <= MENOF.win.good) grade(d); else M.pend.push({ t: M.t, done: false });
  }
  function judgePending() { for (const p of M.pend) if (!p.done) { const d = M.t - p.t; if (d <= MENOF.win.good) { p.done = true; grade(d); } } }
  function grade(d) { const g = d <= MENOF.win.gold ? 'gold' : 'good'; M.beatsNow.push(g); emit({ k: 'beat', grade: g }); }
  function touch(speed) {
    const i = M.i, dev = Math.abs(M.x - M.markX()), b = M.beatsNow.filter((q) => q !== 'none');
    let pts = 10, why = null;
    const needBeats = lv >= 2;
    const allGold = b.length >= (lv >= 2 ? 2 : 1) && b.every((q) => q === 'gold');   // (rule-67 fix: from B the two-beat trick itself — two gold beats)
    if (dev <= MENOF.dev.gold && speed <= MENOF.soft && (!needBeats || allGold)) pts = 40;
    else if ((dev <= MENOF.dev.good && speed <= MENOF.hard) || (needBeats && b.length && speed <= MENOF.hard) || (needBeats && !b.length && speed <= MENOF.hard && dev <= 6)) pts = 20;
    if (speed > MENOF.hard + 1e-9) { M.dmg.medium++; why = 'fastLand'; emit({ k: 'damage', level: 'medium', why, i }); }
    if (why || M.rubbed) pts = Math.min(pts, 10);
    M.pts += pts;
    const rec = { i, dev: +dev.toFixed(2), speed: +speed.toFixed(3), pts, cracked: !!why || M.rubbed, beats: M.beatsNow.slice(), scored: true };
    M.stones.push(rec);
    emit({ k: 'land', ...rec }); emit({ k: 'score', grade: pts >= 40 ? 'gold' : pts >= 20 ? 'good' : 'ok', i });
    M.phase = 'rise'; M.rising = 1.5; M.x = M.markX(); M.v = 0;
  }
  function next() {
    if (M.i + 1 >= n) { M.phase = 'over'; M.done = true; emit({ k: 'done' }); return; }
    if (!fromHeap()) M.hook = M.base = 0;
    begin(M.i + 1);
  }
  M.result = () => { const share = M.pts / M.max, bad = M.dmg.medium + M.dmg.severe; const stars = share >= 0.8 && !bad ? 3 : share >= 0.5 ? 2 : 1; return { stars, share, pts: M.pts, perfect: M.pts >= M.max && !bad, dmg: { ...M.dmg }, stones: M.stones.slice() }; };
  begin(0);
  return M;
}
