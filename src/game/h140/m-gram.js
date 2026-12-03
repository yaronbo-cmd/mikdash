/* ── build 140 ── h140/m-gram.js — document 2 "הגרמושקה", the architectural plans: the rules exactly as docs/specs/shlav-00-he.md v5
 * §3.2, §12.2, §14.4, §15.2, §15.8.3, §15.8.5, §15.9.3. Pure. (Paper Trail, Euclidea: ANCHOR, FOLD, LOCK.)
 *  · three papyrus leaves on two hinges: the PLAN (ground plan), the ELEVATION, the VIEW (Vitruvius 1.2.2: ichnographia, orthographia,
 *    scaenographia). Closed, the elevation lies folded on the plan and the view on the elevation.
 *  · the registration crosses: every region's nine points (c1, c2 the wall line's ends; p1 … p4 the survey stations; d1 … d3 the depth
 *    points) on each leaf (§14.4, §15.8.3: origin c1, the wall's axis û = c1→c2, the second axis inward; the scale c1–c2 = 80 % of the
 *    leaf's width, 10 % margins; the plan and the view: the wall line at 20 % of the leaf's height, n up; the elevation: the base line at
 *    20 %, the height (y − the region's lowest y) × 2).
 *  · A LINE (§12.2, §14.1): the left hand sets the anchor on a cross and leaves it there; the right drags the line's other end; it LOCKS
 *    when the end is within the snap of a cross and the pair is one of the sheet's required segments (gold, a click, a double buzz; a
 *    pale gold line appears on the Mount at the same moment). A pair that is not required does not lock: a reddish CREASE, the line
 *    returns — one error. An end let go off any cross just returns. The order is free (§14.4).
 *  · THE FOLD (§12.2): the tab (96 × 64 dp) pulled 120 dp toward the hinge; the leaf completes by itself. Let go short: it falls back.
 *  · LEVEL A "תוכנית קרקע": the plan's lines (6–8), then one fold: the elevation opens, its base line already projected from the plan.
 *    LEVEL B "חזית": the elevation's lines (4–5: the base line, a height line at each end, the wall's top, the fill's level where there
 *    is fill — its heights from the scroll), then the fold back onto the plan, half transparent: it locks when the base line and the two
 *    end marks lie on the plan's (§15.2). LEVEL C "מבט": no drawing; two folds (open the elevation, open the view), then the left hand
 *    turns the view (±45° in steps of 5°) until all nine points sit within 12 dp of the marks projected from the plan and the elevation
 *    for 0.8 s — the right angle is 30° (§15.2): then the building rises from the page.
 *  · quality (§14.11, §15.2): creases ≤ 1 exact, 2–3 partial, ≥ 4 wrong. A crease per required segment with a wrong try (§15.8.5: per
 *    wrong pair tried from it; several tries one crease); the counter starts again with the sheet.
 *  Score: a line locked in one pull 40, after one wrong try 20, else 10; a fold 20; the view found in one turning movement 40, else 20. */
export const GRAM = { snap: 48, fold: 120, viewStep: 5, viewMax: 45, viewOk: 30, hold: 0.8, pts: { one: 40, two: 20, more: 10, fold: 20, view: 40 } };
const IDS = ['c1', 'c2', 'p1', 'p2', 'p3', 'p4', 'd1', 'd2', 'd3'];
export const PLAN_SEGS = (fill) => ['c1-c2', 'c1-p1', 'c2-p4', 'p1-p2', 'p2-p3', 'p3-p4', ...(fill ? ['d1-d2', 'd2-d3'] : [])];
export const ELEV_SEGS = (fill) => ['c1b-c2b', 'c1b-c1t', 'c2b-c2t', 'c1t-c2t', ...(fill ? ['f1-f3'] : [])];
const key = (a, b) => [a, b].sort().join('-');
/** level B's order (the rule-67 review of build 140, the spec's Middot order): a wall is drawn from its base up — the base line, then a
 *  height line at each end, then the wall's top, then the fill's level. A required line drawn before its time creases like a wrong one. */
export const ELEV_PRE = { 'c1b-c1t': ['c1b-c2b'], 'c2b-c2t': ['c1b-c2b'], 'c1t-c2t': ['c1b-c1t', 'c2b-c2t'], 'f1-f3': ['c1t-c2t'] };

/** the leaves' coordinates of a region's points (§15.8.3, §15.9.3): pts { id: { x, z, y } }, the region's c1, c2, inward n; the leaf
 *  is 1 wide and H high; returns { plan: { id: [u, v] }, elev: { id: [u, v] }, view(θ): { id: [u, v] } } */
export function leafCoords(pts, H = 0.62) {
  const c1 = pts.c1, c2 = pts.c2, L = Math.hypot(c2.x - c1.x, c2.z - c1.z) || 1, ux = (c2.x - c1.x) / L, uz = (c2.z - c1.z) / L, nx = pts.inward.x, nz = pts.inward.z;
  const s = 0.8 / L, ys = IDS.map((k) => pts[k].y), y0 = Math.min(...ys), top = pts.top != null ? pts.top : Math.max(...ys) + 4, fillY = pts.fillY != null ? pts.fillY : top - 2;
  const tn = (p) => ({ t: (p.x - c1.x) * ux + (p.z - c1.z) * uz, n: (p.x - c1.x) * nx + (p.z - c1.z) * nz });
  const plan = {}, elev = {};
  for (const k of IDS) { const q = tn(pts[k]); plan[k] = [0.1 + q.t * s, 0.2 * H + q.n * s]; }
  const ev = (t, y) => [0.1 + t * s, 0.2 * H + (y - y0) * 2 * s];
  elev.c1b = ev(0, pts.c1.y); elev.c2b = ev(L, pts.c2.y); elev.c1t = ev(0, top); elev.c2t = ev(L, top);
  elev.f1 = ev(tn(pts.d1).t, fillY); elev.f3 = ev(tn(pts.d3).t, fillY);
  for (const k of ['p1', 'p4']) elev[k] = ev(tn(pts[k]).t, pts[k].y);   // (two more crosses: the stations' heights, from the scroll)
  const view = (deg) => { const th = deg * Math.PI / 180, o = {}; for (const k of IDS) { const q = tn(pts[k]); const w = q.t * Math.cos(th) - q.n * Math.sin(th), h = (pts[k].y - y0) + 0.5 * (q.t * Math.sin(th) + q.n * Math.cos(th)); o[k] = [0.1 + w * s * 0.9 + 0.05, 0.2 * H + h * s * 0.9]; } return o; };
  return { plan, elev, view, L };
}

export function makeGram(o = {}) {
  const lv = Math.max(1, Math.min(3, o.lv | 0 || 1)), fill = o.fill !== false;
  const need = lv === 1 ? PLAN_SEGS(fill) : lv === 2 ? ELEV_SEGS(fill) : [];
  const M = {
    lv, fill, events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 }, done: false,
    leaf: lv === 2 ? 'elev' : 'plan',          // the leaf in work
    need: need.slice(), locked: [], tries: {}, wrong: new Set(), creases: [], anchor: null, failsHere: 0,
    folds: lv === 3 ? ['open', 'view'] : lv === 2 ? ['back'] : ['open'], foldsDone: 0, phase: lv === 3 ? 'fold' : 'draw',
    view: { deg: 0, held: 0, moves: 0, ok: false },
  };
  M.max = need.length * GRAM.pts.one + M.folds.length * GRAM.pts.fold + (lv === 3 ? GRAM.pts.view : 0);
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n, why) => { M.pts += n; ev({ k: 'score', pts: n, grade: n >= 40 ? 'gold' : n >= 20 ? 'good' : 'ok', why }); return n; };
  /** the crosses of the leaf in work (their ids) */
  M.crosses = () => (M.leaf === 'elev' ? ['c1b', 'c2b', 'c1t', 'c2t', 'p1', 'p4', ...(fill ? ['f1', 'f3'] : [])] : IDS.filter((k) => fill || k[0] !== 'd'));
  /** the left hand: the anchor on a cross (it stays) */
  M.setAnchor = (id) => { if (M.phase !== 'draw' || !M.crosses().includes(id)) return null; M.anchor = id; M.failsHere = 0; return ev({ k: 'anchor', id }); };
  /** the right hand lets the line's end go on cross `id` (null: off every cross — it just returns) */
  M.drop = (id) => {
    if (M.phase !== 'draw' || !M.anchor) return null;
    if (!id || id === M.anchor) return ev({ k: 'back' });
    const k = key(M.anchor, id);
    if (M.locked.includes(k)) return ev({ k: 'already', seg: k });
    const early = lv === 2 && ELEV_PRE[k] && ELEV_PRE[k].filter((q) => !M.locked.includes(q));
    if (M.need.includes(k) && early && early.length) {
      M.failsHere++; M.tries[k] = (M.tries[k] | 0) + 1;
      if (!M.wrong.has(k)) { M.wrong.add(k); M.creases.push(k); M.dmg.light++; ev({ k: 'damage', level: 'light', why: 'קמט' }); }
      return ev({ k: 'crease', seg: k, why: 'order', before: early });
    }
    if (M.need.includes(k)) {
      const n = M.tries[k] | 0; M.locked.push(k);
      gain(n === 0 && M.failsHere === 0 ? GRAM.pts.one : n + M.failsHere <= 1 ? GRAM.pts.two : GRAM.pts.more, 'line');
      ev({ k: 'lock', seg: k, a: M.anchor, b: id });
      M.anchor = id; M.failsHere = 0;   // (the end becomes the next anchor: a path can go on)
      if (M.need.every((s) => M.locked.includes(s))) { M.phase = 'fold'; ev({ k: 'drawn' }); }
      return ev({ k: 'locked', seg: k });
    }
    // a pair that is not required: the crease (one per wrong pair, §15.8.5)
    M.failsHere++;
    const reqFromAnchor = M.need.filter((s) => s.split('-').includes(M.anchor) && !M.locked.includes(s));
    for (const s of reqFromAnchor) M.tries[s] = (M.tries[s] | 0) + 1;
    if (!M.wrong.has(k)) { M.wrong.add(k); M.creases.push(k); M.dmg.light++; ev({ k: 'damage', level: 'light', why: 'קמט' }); }
    return ev({ k: 'crease', seg: k });
  };
  /** a tap on a crease: it lets go (the line is free to be drawn again; the crease stays counted) */
  M.smooth = (k) => ev({ k: 'smooth', seg: k });
  /** THE FOLD: the tab's pull in dp toward the hinge; at 120 the leaf completes by itself */
  M.fold = (dp) => {
    if (M.phase !== 'fold' || M.foldsDone >= M.folds.length) return null;
    if (dp < GRAM.fold) return null;
    const f = M.folds[M.foldsDone++]; gain(GRAM.pts.fold, 'fold'); ev({ k: 'folded', f });
    if (f === 'view') { M.leaf = 'view'; M.phase = 'view'; return ev({ k: 'viewNow' }); }
    if (f === 'open' && lv === 3) { M.leaf = 'elev'; return ev({ k: 'opened' }); }
    return finish();
  };
  M.foldShort = () => ev({ k: 'fallBack' });
  /** LEVEL C: the left hand turns the view (deg, in steps of 5); step(dt) holds the lock */
  M.turn = (deg) => { if (M.phase !== 'view') return null; const d = Math.max(-GRAM.viewMax, Math.min(GRAM.viewMax, Math.round(deg / GRAM.viewStep) * GRAM.viewStep)); if (d !== M.view.deg) { M.view.deg = d; M.view.held = 0; return ev({ k: 'turned', deg: d }); } return null; };
  M.turnStart = () => { if (M.phase === 'view') M.view.moves++; };
  M.step = (dt) => {
    if (M.phase !== 'view' || M.view.ok) return;
    if (M.view.deg === GRAM.viewOk) { M.view.held += dt; if (M.view.held >= GRAM.hold) { M.view.ok = true; gain(M.view.moves <= 1 ? GRAM.pts.view : GRAM.pts.two, 'view'); ev({ k: 'rises' }); finish(); } }
    else M.view.held = 0;
  };
  function finish() { if (M.done) return null; M.done = true; return ev({ k: 'sheet' }); }
  M.quality = () => (M.creases.length <= 1 ? 'exact' : M.creases.length <= 3 ? 'partial' : 'wrong');
  M.result = () => {
    const share = M.max ? Math.min(1, M.pts / M.max) : 0, q = M.quality();
    const stars = q === 'exact' && share >= 0.8 ? 3 : q !== 'wrong' && share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect: stars === 3 && !M.creases.length && M.pts >= M.max, q, errs: M.creases.length };
  };
  return M;
}
