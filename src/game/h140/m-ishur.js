/* ── build 140 ── h140/m-ishur.js — document 4 "לוח האישורים", the tests: the rules exactly as docs/specs/shlav-00-he.md v5 §3.4, §12.4,
 * §14.5, §14.11, §15.1, §15.8.1, §15.8.2, §15.8.6, §15.9.1, §15.9.2. Pure. (Poly Bridge's load test; no stamp of men, no Roman approval.)
 *  · LEVEL A "אבן הניסיון": five snap places under the stone, 1 … 5 left to right (3 the middle); two props; a peg a prop (one tap). The
 *    stone's capacity C (§15.8.1): props on 2 & 4 → 110, 1 & 5 → 90, 1 & 4 or 2 & 5 → 75, any other → 60; a prop without its peg lowers
 *    C one step (never under 60). The right hand lowers the weight 0 … 100 (the slider, 160 dp); the target 70 (an illustration).
 *    The load line by load / C: green to 70 %, yellow to 90 %, red above. Over C the crack's clock runs: 0.8 s → the stone cracks (a free
 *    retry: the arrangement stays to edit, the load back to 0). Passed: the load within 5 of 70 for 0.8 s with no crack (a crack first
 *    when both fall in the same frame, §15.8.1). Green 40 exact, yellow 20 / red 10 partial (§15.8.2).
 *  · LEVEL B "החכמים" (§15.1, §15.8.6, §15.9.1): the sample wall turned by the left hand 0 … 90° (clockwise from above); the angle between
 *    the wall's normal and the sun's rays = the turn + 0 (the wall's 0 faces the camera, the sun from the south: illustration); the
 *    window 70 ± 10. Held 0.8 s in the window: the waves show. Then one full pull of lime (160 dp) on each half: on the drafted rows it
 *    holds, on the gold it slides off. Then the carving on the elevation leaf: one tap. Always exact; 40 for the light found in one turning
 *    movement, else 20; a lime pull 20; the carving 20.
 *  · LEVEL C "לחץ מהצד": two stones below, one on top: left / over the seam / right; two tie pegs (sockets 1 amah each side of the seam).
 *    Two tests in a row on the same arrangement: the side push, then the load offset to a third of the wall. C by §15.8.1's table. Both
 *    green = exact; a yellow or red in either = partial; a crack in either voids the other: back to editing, from the first test. */
export const ISHUR = { target: 70, tol: 5, hold: 0.8, crack: 0.8, light: { goal: 70, win: 10 }, lime: 160, pts: { green: 40, yellow: 20, red: 10, light: 40, lightMore: 20, lime: 20, carve: 20 } };
const STEPS = [60, 75, 90, 110];
/** level A: C from the props' places and their pegs */
export function capA(props, pegs) {
  if (!props || props.length !== 2 || props.some((p) => p == null)) return 0;
  const [a, b] = [...props].sort((x, y) => x - y);
  let c = a === 2 && b === 4 ? 110 : a === 1 && b === 5 ? 90 : (a === 1 && b === 4) || (a === 2 && b === 5) ? 75 : 60;
  const missing = (pegs || []).filter((p) => !p).length;
  let i = STEPS.indexOf(c); i = Math.max(0, i - missing); return STEPS[i];
}
/** level C: C for the test ('side' | 'offset') from the top stone's place and the tie pegs */
export function capC(top, ties, test) {
  if (top !== 'seam') return 60;
  if (ties >= 2) return 110;
  if (ties === 1) return test === 'side' ? 90 : 75;
  return 75;
}
export const colorOf = (load, C) => { const r = C ? load / C : 9; return r <= 0.7 ? 'green' : r <= 0.9 ? 'yellow' : 'red'; };

export function makeIshur(o = {}) {
  const lv = Math.max(1, Math.min(3, o.lv | 0 || 1));
  const M = {
    lv, events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 }, done: false, cracks: 0,
    // A
    props: [null, null], pegs: [false, false],
    // C
    top: null, ties: [false, false], tests: lv === 3 ? ['side', 'offset'] : lv === 1 ? ['top'] : [], ti: 0, results: [],
    // the load
    load: 0, holdT: 0, crackT: 0, phase: lv === 2 ? 'turn' : 'set',
    // B
    turn: 0, moves: 0, lightT: 0, waves: false, limed: { gold: 0, stone: 0 }, carved: false,
  };
  M.max = lv === 2 ? ISHUR.pts.light + 2 * ISHUR.pts.lime + ISHUR.pts.carve : M.tests.length * ISHUR.pts.green;
  const sig = () => JSON.stringify([M.top, M.ties]);
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n, why) => { M.pts += n; ev({ k: 'score', pts: n, grade: n >= 40 ? 'gold' : n >= 20 ? 'good' : 'ok', why }); return n; };
  M.test = () => M.tests[M.ti] || null;
  M.cap = () => (lv === 1 ? capA(M.props, M.pegs) : lv === 3 ? capC(M.top, M.ties.filter(Boolean).length, M.test()) : 0);
  M.ready = () => (lv === 1 ? M.props[0] != null && M.props[1] != null && M.props[0] !== M.props[1] : lv === 3 ? M.top != null : false);
  M.color = () => colorOf(M.load, M.cap());
  /** level A: a prop (0 | 1) to a place (1 … 5) — only while nothing loads the stone */
  M.place = (i, slot) => { if (lv !== 1 || M.load > 0 || M.done) return null; if (slot < 1 || slot > 5 || M.props[1 - i] === slot) return null; M.props[i] = slot; M.pegs[i] = false; return ev({ k: 'placed', i, slot }); };
  M.peg = (i) => { if (lv !== 1 || M.load > 0 || M.props[i] == null || M.done) return null; M.pegs[i] = !M.pegs[i]; return ev({ k: 'peg', i, on: M.pegs[i] }); };
  /** level C: the top stone's place, a tie peg (0 | 1) */
  M.setTop = (p) => { if (lv !== 3 || M.load > 0 || M.done || M.phase === 'load') return null; M.top = p; redo(); return ev({ k: 'top', p }); };
  M.tie = (i) => { if (lv !== 3 || M.load > 0 || M.done || M.phase === 'load') return null; M.ties[i] = !M.ties[i]; redo(); return ev({ k: 'tie', i, on: M.ties[i] }); };
  /** (the review of build 140) a test already passed stays passed while its arrangement stands; a change of the arrangement starts again from the first */
  function redo() { if (M.ti > 0 && M.passedSig !== sig()) { M.ti = 0; M.results = []; ev({ k: 'fromFirst' }); } }
  /** the right hand: the load 0 … 100 */
  M.setLoad = (v) => { if (lv === 2 || M.done || !M.ready()) return null; M.load = Math.max(0, Math.min(100, v)); if (M.phase === 'set' && M.load > 0) M.phase = 'load'; return M.load; };
  M.step = (dt) => {
    if (M.done) return;
    if (lv === 2) { if (M.phase === 'turn') { const a = M.turn; if (Math.abs(a - ISHUR.light.goal) <= ISHUR.light.win) { M.lightT += dt; if (M.lightT >= ISHUR.hold) { M.waves = true; M.phase = 'lime'; gain(M.moves <= 1 ? ISHUR.pts.light : ISHUR.pts.lightMore, 'light'); ev({ k: 'waves' }); } } else M.lightT = 0; } return; }
    if (M.phase !== 'load') return;
    const C = M.cap();
    if (M.load > C) { M.crackT += dt; } else M.crackT = 0;
    if (Math.abs(M.load - ISHUR.target) <= ISHUR.tol) M.holdT += dt; else M.holdT = 0;
    if (M.crackT >= ISHUR.crack) return crack();   // (the crack first, §15.8.1)
    if (M.holdT >= ISHUR.hold) return pass(C);
  };
  function crack() {
    const cause = lv === 1 ? (M.pegs.some((p) => !p) && capA(M.props, [true, true]) > ISHUR.target ? 'pegs' : 'props') : M.top !== 'seam' ? 'seam' : 'ties';
    M.cracks++; M.dmg.light++; ev({ k: 'damage', level: 'light', why: 'סדק' }); ev({ k: 'crack', test: M.test(), cause });
    // a free retry: the arrangement stays to edit; level C keeps a test already passed while the arrangement stands (the review of build 140)
    M.load = 0; M.holdT = 0; M.crackT = 0; M.phase = 'set';
    return null;
  }
  function pass(C) {
    const c = colorOf(M.load, C), t = M.test(); M.results.push(c); M.passedSig = sig(); gain(ISHUR.pts[c], 'test'); ev({ k: 'passed', test: t, color: c, cap: C });
    M.ti++; M.load = 0; M.holdT = 0; M.crackT = 0;
    if (M.ti >= M.tests.length) { M.phase = 'end'; finish(); } else { M.phase = 'set'; ev({ k: 'nextTest', test: M.test() }); }
    return null;
  }
  /** level B */
  M.turnStart = () => { if (lv === 2 && M.phase === 'turn') M.moves++; };
  M.setTurn = (deg) => { if (lv !== 2 || M.phase !== 'turn') return null; M.turn = Math.max(0, Math.min(90, deg)); return M.turn; };
  M.lime = (wall, dp) => {
    if (lv !== 2 || M.phase !== 'lime' || M.limed[wall]) return null;
    if (dp < ISHUR.lime) return ev({ k: 'limeShort', wall });
    // (the review of build 140: a choice that can be wrong) the drafted half first: 40; on the gold the lime slides off — the sages say no, nothing
    // is lost, the drafted half still waits; the stone after the gold: 20
    M.limed[wall] = 1;
    if (wall === 'gold') { ev({ k: 'limeSlides', wall }); return true; }
    gain(M.limed.gold ? ISHUR.pts.lime : 2 * ISHUR.pts.lime, 'lime'); ev({ k: 'limeHolds', wall });
    M.phase = 'carve'; ev({ k: 'carveNow' });
    return true;
  };
  M.carve = () => { if (lv !== 2 || M.phase !== 'carve') return null; M.carved = true; gain(ISHUR.pts.carve, 'carve'); ev({ k: 'carved' }); M.phase = 'end'; return finish(); };
  function finish() { if (M.done) return null; M.done = true; return ev({ k: 'sheet' }); }
  M.quality = () => (lv === 2 ? 'exact' : M.results.length && M.results.every((c) => c === 'green') ? 'exact' : 'partial');
  M.result = () => {
    const share = M.max ? Math.min(1, M.pts / M.max) : 0, q = M.quality();
    const stars = q === 'exact' && share >= 0.8 ? 3 : share >= 0.4 ? 2 : 1;
    return { stars: q === 'partial' ? Math.min(2, stars) : stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect: q === 'exact' && M.pts >= M.max && !M.cracks, q, errs: M.cracks, colors: M.results.slice() };
  };
  return M;
}
