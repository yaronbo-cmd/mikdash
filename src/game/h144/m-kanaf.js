/* ── build 144 ── h144/m-kanaf.js — minigame 1 "הכנף נבנית" (docs/specs/shlav-04-he.md nusach 7 §3.1): the rules, pure.
 * The leaf is built STANDING where it will stay (behind the opening, in a temporary frame); the child does its KEY JOINTS, each turning a
 * defined part of the gold blueprint to wood (§2: level A two joints a leaf, each half the leaf's planks; level B one joint, all of them;
 * the batten and its pegs, all the battens).
 *  THE JOINT (level A's skill, in every visit): LEFT on the new plank, up and down = its height on the wedge under it (1 dp = ½ mm; the
 *  only axis). RIGHT slides toward the fixed plank = pushes it in where the thumb is on it: free until the tenons touch, then the
 *  resistance is felt in the motion (3 dp of thumb per dp of plank, 4 in the last third) and the three tenons go in one after the other
 *  (three small steps, each heard); at the end the shoulder closes and the plank swallows its last 2 dp by itself (a dull knock).
 *  Tenons not against their mortises: the plank stops; pull out a little, correct, push again. A third push in force on a stopped plank
 *  crushes a tenon's shoulder (medium): it goes in, but a thin line of light stays for good.
 *  Then RIGHT slides along the seam over the three pegs, one motion: each peg it passes is driven and draws the plank closer.
 *  THREE CHARACTERS of plank: straight (one push, one knock, the plain sweep) · convex (touches in the middle, open at the ends: push in
 *  the MIDDLE, then the sweep middle → top → bottom in one gesture; from an end the other end opens) · thick tenon (goes in a third and
 *  stops: short push, small pull out, push — three times; one long push in force crushes it).
 *  40 = in on the first push (height within 16 dp a side) · 20 = within 32 dp, or after one or two corrections · 10 = in.
 *  THE BATTEN (level B's skill): drawbore pegs. Peg 1: LEFT moves the batten along (32 dp of thumb per mm, 0 … 4 mm = 128 dp): the
 *  crescent (the plank's wood across the hole) grows and shrinks; RIGHT strikes. 1.5 … 2.5 mm → 40 · 1 … 3 → 20 (a hairline) · under 1 →
 *  loose (10; the test will tell) · over 3 → the peg breaks (0; the stump is pulled with pincers). Pegs 2 and 3: the eye each hole leaves
 *  (7, 9, 11 mm) against the tray's pegs (8, 10, 12): the right one is a hair wider than the eye (+1) → 40; +3 → 20; −1 → loose (10);
 *  +5 → breaks (0).
 *  THE TEST is part of the work: a foot lever lifts the leaf's free corner two fingers; tight joints rise as one body, a loose one shows a
 *  step, a line of light and a creak. The child finds which (no mark), taps it (left), pulls the peg (right), picks a thicker one and
 *  strikes; too thick = the plank cracks (severe: its pegs out, a spare plank in, joined again). Level A's test shows only an open joint.
 *  LEVEL C (שער הניצוץ's upper storey, Middot 1:5): three floor beams (left lines the end up with the stone's notch, right pushes it
 *  in), six floor boards (the height only) each pegged with one sweep, then THE WALK: left leads the kohen along the floor; one board
 *  jumping and creaking = its peg is loose; boards sinking together along a line = the beam under them is not seated. Right taps the
 *  right place (a thick peg; a wedge under the beam's end). Then the guard goes up (a defined act) and walks it.
 * Scores go out as events (h139/act3d.js drains them). The millimetres and the dp are the model's; the child sees no number. */
export const KN = {
  mmPerDp: 0.5, tol40: 8, tol20: 16,
  gap: 36, depth: 36, rFree: 1, rIn: 3, rLast: 4, snap: 2, steps: [0.12, 0.38, 0.62],
  force: 26, thickStop: 1 / 3, pulseBack: 6,
  mmDp: 32, offMax: 4,
  eyes: [7, 9, 11], pegs: [8, 10, 12],
};
function rng(seed) { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
/** the thumb's dp on the push to the plank's depth (dp of plank past the touch): free, then 3 : 1, the last third 4 : 1 */
export function depthOf(thumb) {
  if (thumb <= KN.gap) return thumb - KN.gap;   // (negative: not yet touching)
  let t = thumb - KN.gap; const a = KN.depth * 2 / 3;
  if (t <= a * KN.rIn) return t / KN.rIn;
  t -= a * KN.rIn; return Math.min(KN.depth, a + t / KN.rLast);
}
export const thumbFull = KN.gap + (KN.depth * 2 / 3) * KN.rIn + (KN.depth / 3) * KN.rLast - KN.snap * KN.rLast;
/** a peg against its eye (mm): the grade */
export function pegGrade(t, e) { const d = t - e; return d === 1 ? 'good' : d === 3 ? 'hair' : d < 1 ? 'loose' : 'break'; }
export function offGrade(mm) { return mm >= 1.5 && mm <= 2.5 ? 'good' : mm >= 1 && mm <= 3 ? 'hair' : mm < 1 ? 'loose' : 'break'; }
const GP = { good: 40, hair: 20, loose: 10, break: 0 };

/** the visit's planks: level A four (the three characters, one twice; the two leaves differ), B two (convex and thick, one a leaf) */
export function planksOf(lv, seed) {
  const R = rng(seed * 40503 + lv * 977);
  const h = () => { const s = R() < 0.5 ? -1 : 1; return s * (12 + Math.round(R() * 14)); };   // (mm off: 12 … 26, up or down)
  if (lv === 2) { const first = R() < 0.5 ? 'convex' : 'thick'; return [[{ ch: first, h: h() }], [{ ch: first === 'convex' ? 'thick' : 'convex', h: h() }]]; }
  const twice = ['straight', 'convex', 'thick'][Math.floor(R() * 3) % 3];
  const A = [['straight', 'convex'], ['thick', twice]];
  if (twice === 'straight') A[1] = ['thick', 'straight']; else if (twice === 'convex') A[1] = ['convex', 'thick'];
  return A.map((L) => L.map((ch) => ({ ch, h: h() })));
}

export function makeKanaf(o = {}) {
  const lv = Math.max(1, Math.min(3, o.lv | 0 || 1)), seed = (o.seed | 0) || 11, R = rng(seed * 69069 + 5);
  const M = { lv, events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 }, done: false, leaf: 0, part: lv === 3 ? 'beam' : 'join', leaves: [], j: 0, floor: null };
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n, why, at) => { M.pts += n; ev({ k: 'score', why, pts: n, grade: n >= 40 ? 'gold' : n >= 20 ? 'good' : 'ok', at }); };
  const hurt = (level, why) => { M.dmg[level]++; ev({ k: 'damage', level, why }); };
  if (lv !== 3) {
    const P = planksOf(lv, seed);
    for (let i = 0; i < 2; i++) {
      M.leaves.push({ i, joins: P[i].map((p, j) => ({ j, ch: p.ch, h: p.h, y: 0, pushes: 0, blocked: 0, forced: 0, depth: -KN.gap, inMid: null, pulses: 0, stuckAt: null, crushed: false,
        in: false, swept: false, wrongSweep: 0, open: false, pts: 0, corr: 0 })), batten: lv === 2 ? { pegs: [{ kind: 'off', off: 0, grade: null }, { kind: 'eye', eye: KN.eyes[Math.floor(R() * 3) % 3], t: null, grade: null }, { kind: 'eye', eye: KN.eyes[Math.floor(R() * 3) % 3], t: null, grade: null }], i: 0, stump: false } : { swept: false },
        tested: false, loose: [] });
    }
    M.max = M.leaves.reduce((a, f) => a + f.joins.length * 40 + (lv === 2 ? 3 * 40 : 0), 0);
  }
  const Lf = () => M.leaves[M.leaf];
  const J = () => Lf().joins[M.j];
  M.cur = Lf; M.join = J;

  /* ── the joint ── */
  /** left: the plank's height (mm, from its start: the start is h off the mortises) */
  M.height = (mm) => { const j = J(); if (M.part !== 'join' || j.in || j.depth > 0.5) return null; j.y = Math.max(-40, Math.min(40, mm)); return j.y; };
  M.err = () => { const j = J(); return j ? j.y + j.h : 0; };   // (0 = the tenons against their mortises)
  /** right: a push begins where the thumb is on the plank (u 0 top … 1 foot) */
  M.pushStart = (u) => { const j = J(); if (M.part !== 'join' || j.in) return null; j.pushes++; j.pushU = u; j.thumb0 = Math.max(0, j.depth + KN.gap); j.peak = j.thumb0; j.back = 0; return ev({ k: 'pushStart', u }); };
  /** right: the push's thumb way (dp, from the push's start); returns the plank's depth (plank dp past the touch) */
  M.pushTo = (dp) => {
    const j = J(); if (M.part !== 'join' || j.in || j.thumb0 == null) return null;
    const th = Math.max(0, j.thumb0 + dp);
    let d = depthOf(th);
    const e = Math.abs(M.err());
    // tenons not against their mortises (beyond 16 mm): the plank stops at the touch
    if (d > 0 && e > KN.tol20) {
      if (!j.blockedNow) { j.blockedNow = true; j.blocked++; ev({ k: 'blocked', high: M.err() > 0 }); }
      if (th - KN.gap > KN.force && !j.forcedNow) { j.forcedNow = true; j.forced++; if (j.forced >= 3 || j.blocked >= 3) return crush(j); ev({ k: 'force' }); }
      j.depth = 0; return j.depth;
    }
    // the thick tenon stops at a third until pulsed in (short push, small pull out, push: three times)
    if (j.ch === 'thick' && d > 0) {
      const cap = KN.depth * Math.min(1, KN.thickStop * (1 + j.pulses));
      if (d > cap) {
        if (j.stuckAt == null) { j.stuckAt = th; ev({ k: 'stuck' }); }
        if (th - j.stuckAt > KN.force) return crush(j);
        d = cap;
      }
    }
    // a new tenon in: a step
    const was = j.depth;
    for (const s of KN.steps) if (was < s * KN.depth && d >= s * KN.depth) ev({ k: 'tenon', s, squeak: e > KN.tol40 });
    j.depth = d; if (th > j.peak) j.peak = th;
    if (d >= KN.depth - KN.snap) return seat(j);
    return d;
  };
  /** right: the thumb comes back a little (the thick tenon's pulse) or lifts */
  M.pushBack = (dp) => {
    const j = J(); if (M.part !== 'join' || j.in || j.thumb0 == null) return null;
    if (j.ch === 'thick' && j.stuckAt != null && j.peak - (j.thumb0 + dp) >= KN.pulseBack) { j.pulses++; j.stuckAt = null; ev({ k: 'pulse', n: j.pulses }); }
    return j.pulses;
  };
  M.pushEnd = () => {
    const j = J(); if (!j || j.in) return null; j.thumb0 = null; j.stuckAt = null;
    if (j.blockedNow) { j.blockedNow = false; j.forcedNow = false; j.depth = -4; ev({ k: 'pullOut' }); }   // (a stopped plank comes back a little: correct and push again)
    return null;
  };
  function crush(j) {
    j.crushed = true; hurt('medium', 'crush'); ev({ k: 'crush' });
    return seat(j, true);
  }
  function seat(j, crushed = false) {
    j.depth = KN.depth; j.in = true; j.blockedNow = false; j.thumb0 = null;
    // the convex plank: pushed at an end, the far end stays open (push again in the middle)
    if (j.ch === 'convex' && !crushed && !(j.pushU >= 0.3 && j.pushU <= 0.7)) { j.open = true; j.in = false; j.depth = KN.depth - 6; j.corr++; ev({ k: 'convexEnd' }); return j.depth; }
    j.open = false;
    ev({ k: 'seated', crushed });
    M.part = 'sweep';
    return j.depth;
  }
  /** right: the sweep along the seam, the pegs in the order the thumb passed them (0 top, 1 middle, 2 foot) */
  M.sweep = (order) => {
    const j = J(); if (M.part !== 'sweep') return null;
    const seen = [...new Set(order)]; if (seen.length < 3) return ev({ k: 'sweepPart', n: seen.length });
    let ok = true;
    if (j.ch === 'convex') ok = seen[0] === 1;   // (middle → top → foot; from an end the other end opens)
    if (!ok) { j.wrongSweep++; j.corr++; ev({ k: 'sweepWrong' }); return false; }
    j.swept = true;
    const e = Math.abs(j.y + j.h), corr = j.corr + Math.max(0, j.pushes - 1);
    j.pts = j.crushed ? 10 : corr === 0 && e <= KN.tol40 ? 40 : (e <= KN.tol20 && corr <= 2) ? 20 : 10;
    gain(j.pts, 'join');
    ev({ k: 'joined', pts: j.pts });
    return nextJoin();
  };
  function nextJoin() {
    const f = Lf();
    if (M.j + 1 < f.joins.length) { M.j++; M.part = 'join'; return ev({ k: 'nextJoin' }); }
    M.part = 'batten'; return ev({ k: 'batten' });
  }

  /* ── the batten ── */
  M.battenSweep = (order) => { const f = Lf(); if (M.part !== 'batten' || lv !== 1) return null; if (new Set(order).size < 3) return null; f.batten.swept = true; M.part = 'test'; return ev({ k: 'battenDone' }); };
  M.peg = () => { const f = Lf(); return f.batten.pegs ? f.batten.pegs[f.batten.i] : null; };
  /** level B peg 1: left moves the batten (mm, 0 … 4) */
  M.offset = (mm) => { const p = M.peg(); if (M.part !== 'batten' || !p || p.kind !== 'off' || Lf().batten.stump) return null; p.off = Math.max(0, Math.min(KN.offMax, mm)); return p.off; };
  /** level B pegs 2, 3: left brings a peg of thickness t over its hole */
  M.choose = (t) => { const p = M.peg(); if (M.part !== 'batten' || !p || p.kind !== 'eye' || Lf().batten.stump) return null; p.t = t; return ev({ k: 'choose', t, look: t - p.eye }); };
  /** right strikes */
  M.strike = () => {
    const f = Lf(), b = f.batten, p = M.peg(); if (M.part !== 'batten' || !p || b.stump) return null;
    if (p.kind === 'eye' && p.t == null) return null;
    const g = p.kind === 'off' ? offGrade(p.off) : pegGrade(p.t, p.eye);
    if (g === 'break') { b.stump = true; hurt('medium', 'pegBreak'); return ev({ k: 'pegBreak' }); }
    p.grade = g; p.pts = GP[g]; gain(p.pts, 'peg'); ev({ k: 'pegIn', grade: g });
    b.i++;
    if (b.i >= b.pegs.length) { M.part = 'test'; ev({ k: 'battenDone' }); }
    return g;
  };
  /** right: the stump out with the pincers */
  M.pull = () => { const b = Lf().batten; if (!b.stump) return null; b.stump = false; const p = M.peg(); if (p.kind === 'eye') p.t = null; return ev({ k: 'stumpOut' }); };

  /* ── the test ── */
  /** right presses the foot lever: the loose joints show (A: only an open joint; B: loose pegs) */
  M.test = () => {
    const f = Lf(); if (M.part !== 'test') return null;
    f.loose = [];
    if (lv === 2) f.batten.pegs.forEach((p, i) => { if (p.grade === 'loose') f.loose.push(i); });
    else f.joins.forEach((j, i) => { if (j.open) f.loose.push(i); });
    f.tested = true;
    if (!f.loose.length) { ev({ k: 'tight' }); return leafDone(); }
    M.part = 'fix'; ev({ k: 'loose', which: f.loose.slice() });
    return f.loose.slice();
  };
  /** the fix (level B): tap the creaking peg i (left), out (right), a thicker peg t, strike */
  M.fixPick = (i) => { const f = Lf(); if (M.part !== 'fix') return null; const ok = f.loose.includes(i); ev({ k: 'fixPick', i, ok }); if (ok) f.fixing = i; return ok; };
  M.fixOut = () => { const f = Lf(); if (M.part !== 'fix' || f.fixing == null) return null; f.fixOut = true; return ev({ k: 'fixOut' }); };
  M.fixPeg = (t) => {
    const f = Lf(); if (M.part !== 'fix' || f.fixing == null || !f.fixOut) return null;
    const p = f.batten.pegs[f.fixing], eye = p.kind === 'eye' ? p.eye : 9 - 2 * (1 - Math.min(1, p.off));   // (the first peg's hole: its eye by the batten's offset)
    const g = pegGrade(t, Math.round(eye));
    if (g === 'break') { hurt('severe', 'plankCrack'); ev({ k: 'plankCrack' }); f.fixOut = false; return 'crack'; }   // (its pegs out, a spare plank in: the joint again: the spec's severe; the child strikes again)
    if (g === 'loose') { ev({ k: 'stillLoose' }); return g; }
    p.grade = g; const add = Math.max(0, GP[g] / 2 - (p.pts | 0)); if (add > 0) { p.pts += add; gain(add, 'fix'); }
    f.loose = f.loose.filter((q) => q !== f.fixing); f.fixing = null; f.fixOut = false;
    ev({ k: 'fixed', grade: g });
    if (!f.loose.length) { M.part = 'test'; ev({ k: 'retest' }); }
    return g;
  };
  /** level A: an open joint is swept again */
  M.reSweep = (i, order) => { const f = Lf(); if (M.part !== 'fix' || lv !== 1) return null; const j = f.joins[i]; if (!j || !j.open || new Set(order).size < 3) return null; j.open = false; f.loose = f.loose.filter((q) => q !== i); ev({ k: 'fixed' }); if (!f.loose.length) { M.part = 'test'; ev({ k: 'retest' }); } return true; };
  function leafDone() {
    ev({ k: 'leafDone', i: M.leaf });
    if (M.leaf === 0) { M.leaf = 1; M.j = 0; M.part = 'join'; return ev({ k: 'nextLeaf' }); }
    M.done = true; return ev({ k: 'done' });
  }

  /* ── level C: the upper storey's floor ── */
  if (lv === 3) {
    const beams = [0, 1, 2].map((i) => ({ i, e0: (R() < 0.5 ? -1 : 1) * (10 + Math.round(R() * 12)), y: 0, in: false, pts: 0 }));
    const boards = [0, 1, 2, 3, 4, 5].map((i) => ({ i, h: (R() < 0.5 ? -1 : 1) * (8 + Math.round(R() * 14)), y: 0, in: false, pegged: false, pts: 0 }));
    M.floor = { beams, boards, b: 0, walk: null, faults: null, fixed: { peg: false, beam: false }, taps: 0, guard: false };
    M.max = 3 * 40 + 6 * 40 + 2 * 40 + 40;
  }
  M.beam = () => M.floor && M.floor.beams[M.floor.b];
  M.board = () => M.floor && M.floor.boards[M.floor.b];
  M.beamY = (mm) => { const b = M.beam(); if (M.part !== 'beam' || !b) return null; b.y = Math.max(-40, Math.min(40, mm)); return b.y; };
  M.beamIn = () => {
    const F = M.floor, b = M.beam(); if (M.part !== 'beam' || !b) return null;
    const e = Math.abs(b.y + b.e0); if (e > KN.tol20) return ev({ k: 'blocked', high: b.y + b.e0 > 0 });
    b.in = true; b.err = e; b.pts = e <= KN.tol40 ? 40 : 20; gain(b.pts, 'beam'); ev({ k: 'beamIn', i: b.i });
    if (++F.b >= 3) { F.b = 0; M.part = 'board'; ev({ k: 'boards' }); }
    return b.pts;
  };
  M.boardY = (mm) => { const b = M.board(); if (M.part !== 'board' || !b || b.in) return null; b.y = Math.max(-40, Math.min(40, mm)); return b.y; };
  M.boardIn = () => {
    const b = M.board(); if (M.part !== 'board' || !b || b.in) return null;
    const e = Math.abs(b.y + b.h); if (e > KN.tol20) return ev({ k: 'blocked', high: b.y + b.h > 0 });
    b.in = true; b.err = e; return ev({ k: 'boardIn', i: b.i });
  };
  M.boardPeg = (order) => {
    const F = M.floor, b = M.board(); if (M.part !== 'board' || !b || !b.in || new Set(order).size < 3) return null;
    b.pegged = true; b.pts = b.err <= KN.tol40 ? 40 : 20; gain(b.pts, 'board'); ev({ k: 'boardDone', i: b.i });
    if (++F.b >= 6) { M.part = 'walk'; F.faults = faults(); ev({ k: 'walk', faults: F.faults }); }
    return b.pts;
  };
  /** the faults sit where the child's own work was least good: the loosest board's peg, the least seated beam (§3.1 level C) */
  function faults() {
    const F = M.floor;
    const board = F.boards.reduce((a, b) => (b.err > a.err ? b : a), F.boards[0]).i;
    const beam = F.beams.reduce((a, b) => (b.err > a.err ? b : a), F.beams[0]).i;
    const perfect = F.boards.every((b) => b.err <= KN.tol40) && F.beams.every((b) => b.err <= KN.tol40);
    return perfect ? { board: null, beam: null, quiet: true } : { board, beam, quiet: false };
  }
  /** the walk: the kohen at u (0 … 1 along the floor) on board row r: what the floor does under him */
  M.under = (boardI) => {
    const F = M.floor; if (!F || !F.faults) return 'quiet';
    if (F.faults.board === boardI && !F.fixed.peg) return 'jump';
    if (F.faults.beam != null && !F.fixed.beam && Math.abs(boardI - F.faults.beam * 2.5) <= 1.2) return 'sink';
    return 'quiet';
  };
  /** right taps: kind 'peg' on board i, or 'wedge' under beam i */
  M.floorTap = (kind, i) => {
    const F = M.floor; if (M.part !== 'walk') return null; F.taps++;
    if (kind === 'peg' && F.faults.board === i && !F.fixed.peg) { F.fixed.peg = true; gain(F.taps <= 2 ? 40 : 20, 'floorFix'); ev({ k: 'floorFix', kind }); }
    else if (kind === 'wedge' && F.faults.beam === i && !F.fixed.beam) { F.fixed.beam = true; gain(F.taps <= 2 ? 40 : 20, 'floorFix'); ev({ k: 'floorFix', kind }); }
    else { ev({ k: 'floorMiss', kind, i }); return false; }
    return true;
  };
  M.floorQuiet = () => { const F = M.floor; return !!F && !!F.faults && (F.faults.quiet || ((F.faults.board == null || F.fixed.peg) && (F.faults.beam == null || F.fixed.beam))); };
  /** the guard goes up: 40 a quiet floor (a floor that creaks under him gets 20) */
  M.guard = () => {
    const F = M.floor; if (M.part !== 'walk' || F.guard) return null;
    F.guard = true; const q = M.floorQuiet();
    if (F.faults.quiet) { gain(80, 'floorQuiet'); ev({ k: 'bonusQuiet' }); }   // (nothing to fix: the two fixes' points; the bonus "a floor that passed with no fix" is the act's, outside the stars)
    gain(q ? 40 : 20, 'guard');
    M.done = true; ev({ k: 'guard', quiet: q }); return ev({ k: 'done' });
  };
  M.result = () => {
    const share = M.max ? Math.max(0, M.pts) / M.max : 0, big = M.dmg.medium + M.dmg.severe;
    const stars = !big && share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect: stars === 3 && !M.dmg.light && M.pts >= M.max };
  };
  /** what stays in the world: each leaf's light lines (crushed joints) and stumps */
  M.out = () => ({ leaves: M.leaves.map((f) => ({ lines: f.joins.filter((j) => j.crushed).length, chars: f.joins.map((j) => j.ch) })) });
  return M;
}
