/* ── build 146 ── h146/m-mashkof.js — minigame 3 "המשקוף נושא" (docs/specs/shlav-02-he.md v5 §3.3), the rules. Pure.
 * THE MODEL (a port of docs/specs/shlav-02-sim/mashkof_sim.py, the spec's tested script): a rigid lintel on one-sided spring supports —
 * the two jambs (stiff ×10) and two or three timber props on wedge pairs; every step solves the forces and the moments and gives the
 * load on each support and the tilt. Along the lintel in amot 0 … 14 (its middle 7); the jambs at 1 and 13 (the opening's edges ±5 in
 * the world, the seats ±6), the props at 4 and 10 (and 7), the ascent stones' seats (level C) at 3, 7, 11. Millimetres up, tons.
 *  · a wedge PAIR is one release unit: a tap selects the prop's pair, a swipe pulls both heads — the prop goes down one step (5 mm), a
 *    long swipe two (level C: always one). The initial gap over the jambs is 15 mm (three steps); the fourth frees the prop.
 *  · level B: the right prop (seen from the court outward) stands 10 mm tall, the left pair is STUCK: a swipe does nothing (a dry creak);
 *    two taps of the right hand on the selected stuck pair make it jump two steps at once (no time window between the taps).
 *    The next visit at level B is the mirror (flip).
 *  · thresholds compared with the model's EXACT value (§3.3 condition 1): two props of 6 t — shout above 57 %, crack above 63 %; the
 *    sparks gate (10 t, three props) — shout above 54 %, crack above 58 %.
 *  · the plumb (an A-frame level, Britannica "A-frame level": the Egyptians' tool): off its mark above one step of tilt (10 mm between the
 *    jambs); level C a wide mark (the plumb moves while the load passes: §3.3).
 *  · an end that lands on its jamb while the plumb is off: a chip in its corner (medium) — and the other prop shouts (the model says so).
 *  · a cracked prop (severe): the crane's rope catches the lintel (it does not fall); raise it a little (right hand up) and tap the cracked
 *    prop: the kohen sets a new one, every wedge back to the start; lower again and release anew. That lintel scores at most 10.
 *  Score of the lintel (§3.3): levels A, B: 40 the plumb never left its mark (B: since it was levelled), 20 it left and came back, no
 *  damage, 10 with damage. Level C: 40 no prop shouted, 20 one shouted and none cracked, 10 with damage. */
export const MASH = {
  k: 0.7, kj: 7, D: 5, G: 3, mark: 10, markC: 26,
  two: { W: 6, warn: 0.57, crack: 0.63 }, three: { W: 6, stone: 2, warn: 0.54, crack: 0.58 },
  props2: [4, 10], props3: [4, 7, 10], seats: [3, 7, 11], jambs: [1, 13], tall: 10, quiet: 0.25,
};
/** the forces: supports [{ s, top, k }], loads [[s, w]] → { y, th, F } (u(s) = y + th (s − 7) is the lintel's underside) */
export function solve(supports, loads) {
  const W = loads.reduce((a, [, w]) => a + w, 0), Mo = loads.reduce((a, [s, w]) => a + w * (s - 7), 0);
  const active = supports.map(() => true); let y = 0, th = 0, F = supports.map(() => 0);
  for (let it = 0; it < 50; it++) {
    let a = 0, b = 0, c = 0, r1 = 0, r2 = 0;
    supports.forEach((q, i) => { if (!active[i]) return; const d = q.s - 7; a += q.k; b += q.k * d; c += q.k * d * d; r1 += q.k * q.top; r2 += q.k * q.top * d; });
    const det = a * c - b * b; if (Math.abs(det) < 1e-12) return null;
    const A1 = r1 - W, A2 = r2 - Mo;
    y = (A1 * c - b * A2) / det; th = (a * A2 - b * A1) / det;
    F = supports.map((q) => q.k * (q.top - y - th * (q.s - 7)));
    const nw = F.map((f) => f > 1e-9);
    if (nw.every((v, i) => v === active[i])) break;
    let bi = -1, bv = -1; nw.forEach((v, i) => { if (v !== active[i] && Math.abs(F[i]) > bv) { bv = Math.abs(F[i]); bi = i; } });
    active[bi] = nw[bi];
  }
  F = F.map((f, i) => (active[i] ? Math.max(0, f) : 0));
  return { y, th, F };
}
/** a lintel level at height g over the jambs: prop tops = g + F0 / k (+ offs) */
export function rig(props, loads, g, k = MASH.k, offs = null) {
  const n = props.length, W = loads.reduce((a, [, w]) => a + w, 0), Mo = loads.reduce((a, [s, w]) => a + w * (s - 7), 0);
  const d = props.map((p) => p - 7), S2 = d.reduce((a, x) => a + x * x, 0);
  const F0 = d.map((x) => W / n + (Mo * x) / S2);
  return { props: props.slice(), tops: F0.map((f, i) => g + f / k + (offs ? offs[i] : 0)), k, kj: 10 * k, loads, W };
}
export function stateOf(R) {
  const sup = [{ s: MASH.jambs[0], top: 0, k: R.kj }, ...R.props.map((p, i) => ({ s: p, top: R.tops[i], k: R.k })), { s: MASH.jambs[1], top: 0, k: R.kj }];
  const r = solve(sup, R.loads);
  return { y: r.y, th: r.th, jl: r.F[0], jr: r.F[r.F.length - 1], F: r.F.slice(1, -1), tilt: r.th * 12 };
}

/** one lintel visit. o: { lv: 1 | 2 | 3, flip (level B's mirror), seats: [two of 0, 1, 2] (level C: where the first two stones went) } */
export function makeMashkof(o = {}) {
  const lv = o.lv | 0 || 1, C = lv === 3, P = C ? MASH.three : MASH.two;
  const props = C ? MASH.props3 : MASH.props2;
  const M = {
    lv, events: [], phase: C ? 'seat' : 'release', sel: -1, n: props.map(() => 0), stuck: -1, taps: 0, seats: [], st: null, R: null,
    warnT: P.warn * (C ? P.W + 3 * P.stone : P.W), crackT: P.crack * (C ? P.W + 3 * P.stone : P.W), shouted: false, cracked: false, chipped: false,
    out: false, levelled: lv !== 2, everOut: false, pts: 0, max: 40 + (C ? 120 : 0), dmg: { medium: 0, severe: 0 }, cap: 40, landed: [false, false], steps: 0, stoneGrades: [],
    get props() { return props; },
    get W() { return M.R ? M.R.W : P.W; },
  };
  const emit = (e) => { M.events.push(e); return e; };
  function setup() {
    const loads = [[7, P.W], ...M.seats.map((i) => [MASH.seats[i], P.stone])];
    const offs = lv === 2 ? (o.flip ? [MASH.tall, 0] : [0, MASH.tall]) : null;
    M.R = rig(props, loads, MASH.G * MASH.D, MASH.k, offs);
    M.n = props.map(() => 0); M.stuck = lv === 2 ? (o.flip ? 1 : 0) : -1; M.taps = 0; M.landed = [false, false];
    M.st = stateOf(M.R); M.out = Math.abs(M.st.tilt) > M.mark() + 1e-6;
  }
  M.mark = () => (C ? MASH.markC : MASH.mark);
  /** level C: an ascent stone set on a seat (0 west, 1 middle, 2 east) with the crane's grade (the stone's own score: 10 / 20 / 40) */
  M.seat = (i, grade = 40) => {
    if (!C || M.phase !== 'seat' || M.seats.includes(i) || i < 0 || i > 2) return null;
    M.seats.push(i); M.stoneGrades.push(grade); M.pts += grade; emit({ k: 'score', grade: grade >= 40 ? 'gold' : grade >= 20 ? 'good' : 'ok', what: 'stone' });
    if (M.seats.length === 2) { M.phase = 'release'; setup(); emit({ k: 'loaded', F: M.st.F.slice() }); }
    return M.seats.length;
  };
  /** the load on prop i as a share of the crack threshold (the feedback's strength: creak, tremble, dust) */
  M.loadK = (i) => (M.st ? Math.min(1.2, M.st.F[i] / M.crackT) : 0);
  M.free = (i) => !!M.st && M.st.F[i] <= 1e-9 && M.n[i] > 0;
  /** the sound a tap draws from prop i: 'loaded' (low long creak) | 'free' (hollow knock) | 'stuck' (short dry creak) */
  M.voice = (i) => (i === M.stuck ? 'stuck' : M.st && M.st.F[i] < 0.25 * M.crackT ? 'free' : 'loaded');
  M.select = (i) => { if (M.phase !== 'release' && M.phase !== 'recover') return null; if (i < 0 || i >= props.length) return null; M.sel = i; M.taps = 0; return emit({ k: 'select', i, voice: M.voice(i) }); };
  /** a swipe of the right hand on the selected pair: 1 or 2 steps (level C: 1) */
  M.pull = (steps = 1) => {
    if (M.phase !== 'release' || M.sel < 0) return null;
    const i = M.sel; if (M.free(i)) return emit({ k: 'loose', i });
    if (i === M.stuck) return emit({ k: 'stuck', i });
    return apply(i, C ? 1 : Math.max(1, Math.min(2, steps | 0)));
  };
  /** a tap of the right hand on the selected pair: only a stuck pair answers — the first shakes dust, the second jumps it two steps */
  M.knock = () => {
    if (M.phase !== 'release' || M.sel < 0 || M.sel !== M.stuck) return null;
    M.taps++; if (M.taps < 2) return emit({ k: 'dust', i: M.sel });
    const i = M.sel; M.stuck = -1; M.taps = 0; emit({ k: 'jump', i }); return apply(i, 2);
  };
  function apply(i, steps) {
    for (let s = 0; s < steps; s++) { M.n[i]++; M.R.tops[i] -= MASH.D; }
    M.steps++;
    const before = M.landed.slice(); M.st = stateOf(M.R);
    const f = Math.max(...M.st.F), tilt = Math.abs(M.st.tilt), off = tilt > M.mark() + 1e-6;
    M.landed = [M.st.jl > 1e-9, M.st.jr > 1e-9];
    const e = emit({ k: 'step', i, n: M.n[i], F: M.st.F.slice(), tilt: M.st.tilt, jl: M.st.jl, jr: M.st.jr });
    if (f > M.crackT) {   // a prop cracks: the rope catches the lintel (§3.3 "מסלול ההמשך")
      const j = M.st.F.indexOf(f); M.cracked = true; M.dmg.severe++; M.cap = 10; M.phase = 'recover'; M.broken = j;
      emit({ k: 'damage', level: 'severe', why: 'propCrack', i: j }); emit({ k: 'caught', i: j }); return e;
    }
    if (f > M.warnT) { M.shouted = true; emit({ k: 'shout', i: M.st.F.indexOf(f) }); if (C) M.cap = Math.min(M.cap, 20); }
    for (const [s, was] of [[0, before[0]], [1, before[1]]]) {
      if (M.landed[s] && !was) { emit({ k: 'land', side: s }); if (!C && off) { M.chipped = true; M.dmg.medium++; M.cap = 10; emit({ k: 'damage', level: 'medium', why: 'chip', side: s }); } }
    }
    if (lv === 2 && !M.levelled && !off) M.levelled = true;
    if (off && M.levelled && !M.out) { M.everOut = true; if (!C) M.cap = Math.min(M.cap, 20); emit({ k: 'plumbOut' }); }
    if (!off && M.out) emit({ k: 'plumbBack' });
    M.out = off;
    if (M.landed[0] && M.landed[1] && !M.closed) { M.closed = true; emit({ k: 'closed' }); }   // both strips of light shut: the moment of choice
    if (M.st.jl + M.st.jr >= 0.999 * M.R.W) { M.phase = 'test'; emit({ k: 'seated' }); }
    return e;
  }
  /** after a crack: the rope lifted (right up) and the cracked prop tapped — a new prop, every wedge back to the start */
  M.replace = () => { if (M.phase !== 'recover') return null; setup(); M.phase = 'release'; M.sel = -1; M.closed = false; M.out = Math.abs(M.st.tilt) > M.mark() + 1e-6; return emit({ k: 'replaced' }); };
  /** the load test (Poly Bridge's proof): the course stone over the lintel; cannot fail. A hairline crack stays where damage was */
  M.test = (grade = 40) => {
    if (M.phase !== 'test') return null;
    const hair = M.dmg.medium + M.dmg.severe > 0;
    let g = M.cap >= 40 ? 40 : M.cap >= 20 ? 20 : 10;
    if (lv === 2 && !M.everOut && M.cap >= 40) g = 40;
    M.pts += g; emit({ k: 'score', grade: g >= 40 ? 'gold' : g >= 20 ? 'good' : 'ok', what: 'lintel' }); M.lintelGrade = g;
    if (C) { M.pts += grade; M.stoneGrades.push(grade); emit({ k: 'score', grade: grade >= 40 ? 'gold' : grade >= 20 ? 'good' : 'ok', what: 'stone' }); }
    emit({ k: 'tested', hair });
    M.phase = 'done'; M.done = true; return g;
  };
  M.result = () => { const share = M.pts / M.max, bad = M.dmg.medium + M.dmg.severe; const stars = share >= 0.8 && !bad ? 3 : share >= 0.5 ? 2 : 1; return { stars, share, pts: M.pts, perfect: M.pts >= M.max && !bad, dmg: { ...M.dmg }, hair: bad > 0 }; };
  if (!C) setup(); else { M.R = null; M.st = null; }
  return M;
}
/** the heaviest-first rule's every route for level C (tests): for each tie, every choice */
export function heaviestRoutes(seats) {
  const out = [];
  (function go(n, seq, mx) {
    const L = makeMashkof({ lv: 3 }); seats.forEach((s) => L.seat(s)); L.n = [0, 0, 0];
    n.forEach((k, i) => { L.R.tops[i] -= k * MASH.D; }); const s = stateOf(L.R); mx = Math.max(mx, ...s.F);
    if (s.jl + s.jr >= 0.999 * L.R.W || seq.length > 30) { out.push({ seq, peak: mx, warn: L.warnT }); return; }
    const alive = [0, 1, 2].filter((i) => s.F[i] > 1e-9 || n[i] === 0), top = Math.max(...alive.map((i) => s.F[i]));
    for (const i of alive) if (s.F[i] >= top - 0.02) { const m = n.slice(); m[i]++; go(m, seq + 'WME'[i], mx); }
  })([0, 0, 0], '', 0);
  return out;
}
