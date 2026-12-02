/* ── build 139 ── h139/m-choma.js — minigame 3 "חומת הענקים", the rules exactly as docs/specs/shlav-01-he.md v6 §12.3 (and §3.3).
 * Pure. Units: a unit = 5 amot (drawn 40 dp when the screen allows; the view's business). A SHORT stone is 2 units, a LONG 3.
 *  · the stock of every course is FIXED (the table below: longs + shorts, the new supply of that course); every stone not laid passes to
 *    the next course on the same face and adds to its supply. The game never adds stones. test/h139-v6.test.mjs runs the same check the
 *    spec ran: with the carry-over, every row of the table has a sequence of placings in which every joint of every course is bound.
 *  · the joints' rule, geometric: a joint is the vertical line between two neighbouring stones, measured in units from the row's start;
 *    it is BOUND when the nearest joint of the course below is at least one unit away, otherwise OPEN. The row's ends are not joints; in
 *    the first course every joint is bound. 3 open joints one above the other (the same place, within half a unit): the top course slips
 *    (medium) — cleared, its stones back to the heap, laid again.
 *  · placing: the stone is accepted when its centre is within half a unit of its place (short) or 0.3 unit (long), moving slower than
 *    half a unit a second (the long one lags and sways after the finger: lead it smoothly and let it calm). Otherwise it lands crooked,
 *    rises again, and he tries again with no penalty; the same stone's third crooked landing scratches it (light; it stays laid).
 *    A tap on the last laid stone returns it to the heap, no penalty (a row that does not close can be mended).
 *  · level B, the corner: each face its own row, measured from the corner. In the odd courses face A is 8 units from the corner and
 *    face B 7 units starting at unit 1 (its first unit is face A's corner stone's thickness); in the even courses the other way round —
 *    so the corner stone alternates between the faces by itself, and the joints' rule is the same rule on each face.
 *  · level C, lead: after every course 3 binding points (4 in a row of 16); tap a point, the right slider sets the pouring RATE (0..40%
 *    a second); the groove fills by it, with a gauge; bring the slider back to zero between 90% and 100%. Over 100%: an overflow (light).
 *    Stopped under 90%: go on filling.
 *  Score: a placing at the first try 10 · a bound joint 20 · a whole course with no open joint 40 · a lead point filled 10.
 */
export const CHOMA = {
  short: 2, long: 3, tol: { 2: 0.5, 3: 0.3 }, calm: 0.5, crooked: 3, stack: 3, near: 0.5,
  rows: {
    1: { len: [12, 12, 12], stock: [[2, 4], [3, 3], [2, 4]] },
    2: {
      A: { len: [8, 7, 8, 7], from: [0, 1, 0, 1], stock: [[2, 2], [1, 3], [2, 2], [1, 3]] },
      B: { len: [7, 8, 7, 8], from: [1, 0, 1, 0], stock: [[1, 3], [2, 2], [1, 3], [2, 2]] },
    },
    3: { len: [16, 16, 16, 16], stock: [[4, 3], [3, 4], [4, 3], [3, 4]] },
    sw8: { len: [12, 12, 12, 12, 12, 12, 12, 12], stock: [[2, 4], [3, 3], [2, 4], [3, 3], [2, 4], [3, 3], [2, 4], [3, 3]] },
  },
  lead: { max: 0.4, lo: 0.9, hi: 1.0 },
  pts: { first: 10, bound: 20, row: 40, lead: 10 }, dmg: { light: 0, medium: 20, severe: 40 },
};

/** the joints of a row of stones [{ x, len }] (x from the row's own start `from`, absolute from the corner/edge): every inner boundary */
export function jointsOf(stones) { const J = []; const s = [...stones].sort((a, b) => a.x - b.x); for (let i = 0; i + 1 < s.length; i++) J.push(s[i].x + s[i].len); return J; }
export const boundTo = (x, below) => !below || !below.length || below.every((y) => Math.abs(x - y) >= 1 - 1e-9);

/** the plan of one visit: its faces, each with its courses (len, from, stock). region 's' and level C: rows of 16. */
export function planOf(lv, region = 'sw') {
  if (lv === 2) { const T = CHOMA.rows[2]; return { faces: ['A', 'B'], courses: 4, face: { A: T.A, B: T.B } }; }
  if (lv === 3 || region === 's') { const T = CHOMA.rows[3]; return { faces: ['A'], courses: lv === 1 ? 3 : 4, face: { A: { len: T.len, from: [0, 0, 0, 0], stock: T.stock } } }; }
  const T = CHOMA.rows[1]; return { faces: ['A'], courses: 3, face: { A: { len: T.len, from: [0, 0, 0], stock: T.stock } } };
}

/** the check of the spec: with the carry-over, is there a sequence of placings with every joint bound in every course? */
export function solvable(face, courses = face.len.length) {
  const L = [], S = [];
  function rows(len, from, l, s, below) {   // every way to lay a row of `len` from `from` with at most l longs, s shorts, all joints bound
    const out = [];
    (function go(x, nl, ns, acc) {
      if (x === from + len) { out.push({ acc: acc.slice(), nl, ns }); return; }
      for (const [k, w] of [[0, 3], [1, 2]]) {
        if (k === 0 && nl >= l) continue; if (k === 1 && ns >= s) continue;
        const end = x + w; if (end > from + len) continue;
        if (end < from + len && !boundTo(end, below)) continue;
        acc.push({ x, len: w }); go(end, nl + (k === 0), ns + (k === 1), acc); acc.pop();
      }
    })(from, 0, 0, []);
    return out;
  }
  function dfs(c, carryL, carryS, below) {
    if (c >= courses) return true;
    const l = carryL + face.stock[c][0], s = carryS + face.stock[c][1];
    for (const r of rows(face.len[c], face.from ? face.from[c] : 0, l, s, c === 0 ? null : below)) {
      if (dfs(c + 1, l - r.nl, s - r.ns, jointsOf(r.acc))) { L.unshift(r.acc); return true; }
    }
    return false;
  }
  const ok = dfs(0, 0, 0, null); void S; return ok ? L : null;
}

export function makeChoma({ lv = 1, region = 'sw' } = {}) {
  const plan = planOf(lv, region);
  const M = {
    lv, region, plan, course: 0, face: plan.faces[0],
    laid: {}, heap: {}, held: null, tries: 0, lead: null, leadPts: [], events: [], pts: 0, max: 0,
    dmg: { light: 0, medium: 0, severe: 0 }, done: false, openStack: {},
  };
  for (const f of plan.faces) { M.laid[f] = []; M.heap[f] = { l: plan.face[f].stock[0][0], s: plan.face[f].stock[0][1] }; }
  // the possible: every stone of a closing sequence placed first time, every joint bound, every course clean, every lead point
  { const sol = {}; for (const f of plan.faces) sol[f] = solvable(plan.face[f], plan.courses) || [];
    for (const f of plan.faces) for (const row of sol[f]) M.max += row.length * CHOMA.pts.first + (row.length - 1) * CHOMA.pts.bound + CHOMA.pts.row;
    if (lv === 3) M.max += plan.courses * (plan.face.A.len[0] >= 16 ? 4 : 3) * CHOMA.pts.lead; }
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n, why, grade, at) => { M.pts += n; ev({ k: 'score', why, pts: n, grade, at }); };
  const hurt = (k, why) => { M.dmg[k]++; ev({ k: 'damage', level: k, why, pts: -CHOMA.dmg[k] }); };
  const F = () => plan.face[M.face];
  M.len = () => F().len[M.course]; M.from = () => (F().from ? F().from[M.course] : 0);
  M.row = (f = M.face, c = M.course) => M.laid[f][c] || (M.laid[f][c] = []);
  M.cursor = () => { const r = M.row(); return r.length ? r[r.length - 1].x + r[r.length - 1].len : M.from(); };
  M.below = (f = M.face, c = M.course) => (c > 0 ? jointsOf(M.row(f, c - 1)) : null);
  M.rowDone = (f = M.face) => { const r = M.row(f); const end = r.length ? r[r.length - 1].x + r[r.length - 1].len : M.from(); return end === plan.face[f].from[M.course] + plan.face[f].len[M.course]; };
  /** switch faces (level B: the arrow; the camera turns 90°) */
  M.switchFace = () => { if (plan.faces.length < 2 || M.held) return null; M.face = M.face === 'A' ? 'B' : 'A'; return ev({ k: 'face', face: M.face }); };
  /** the left hand taps a stone in the heap: it hangs */
  M.pick = (len) => {
    if (M.done || M.lead || M.held) return null; const h = M.heap[M.face];
    if (len === 3 ? h.l <= 0 : h.s <= 0) return ev({ k: 'none', len });
    if (len === 3) h.l--; else h.s--; M.held = { len, crooked: 0 }; return ev({ k: 'pick', len });
  };
  M.putBack = () => { if (!M.held) return null; const h = M.heap[M.face]; if (M.held.len === 3) h.l++; else h.s++; M.held = null; return ev({ k: 'back' }); };
  /** the lowering reached the row: off = the stone's centre's distance from its place (units), speed = its sideways speed (units/s) */
  M.land = (off, speed = 0) => {
    if (!M.held) return null; const st = M.held, x = M.cursor(), end = x + st.len;
    if (end > M.from() + M.len()) return ev({ k: 'nofit', len: st.len });
    const ok = Math.abs(off) <= CHOMA.tol[st.len] + 1e-9 && Math.abs(speed) <= CHOMA.calm + 1e-9;
    if (!ok) { st.crooked++; if (st.crooked < CHOMA.crooked) return ev({ k: 'crooked', n: st.crooked, len: st.len }); hurt('light', 'scratch'); }
    const stone = { x, len: st.len, scratched: st.crooked >= CHOMA.crooked, first: st.crooked === 0 };
    M.row().push(stone); M.held = null;
    if (stone.first) gain(CHOMA.pts.first, 'first', 'ok', x + st.len / 2);
    const out = ev({ k: 'laid', x, len: st.len, scratched: stone.scratched });
    if (end < M.from() + M.len()) {   // a new joint at the stone's end
      const below = M.below(), bound = boundTo(end, below);
      stone.joint = { at: end, bound };
      if (bound) gain(CHOMA.pts.bound, 'bound', 'good', end);
      else { ev({ k: 'open', at: end }); if (stackAt(end) >= CHOMA.stack) return slipCourse(end); }
    }
    if (M.rowDone()) return closeRow();
    return out;
  };
  /** how many open joints stand one above the other at x, up to this course (the same place, within half a unit) */
  function stackAt(x) {
    let n = 0; for (let c = M.course; c >= 1; c--) { const r = M.row(M.face, c); const opens = r.filter((s) => s.joint && !s.joint.bound).map((s) => s.joint.at); if (opens.some((y) => Math.abs(y - x) <= CHOMA.near)) n++; else break; } return n;
  }
  M.stackAt = stackAt;
  function slipCourse(at) {
    hurt('medium', 'slip'); const r = M.row(), h = M.heap[M.face];
    for (const s of r) { if (s.len === 3) h.l++; else h.s++; } M.laid[M.face][M.course] = [];
    return ev({ k: 'slip', at });
  }
  /** a tap on the last laid stone: back to the heap, no penalty (its points stay given only once: they are taken back) */
  M.undo = () => {
    if (M.held || M.lead) return null; const r = M.row(); const s = r.pop(); if (!s) return null;
    const h = M.heap[M.face]; if (s.len === 3) h.l++; else h.s++;
    if (s.first) M.pts -= CHOMA.pts.first; if (s.joint && s.joint.bound) M.pts -= CHOMA.pts.bound;
    return ev({ k: 'undo', x: s.x });
  };
  function closeRow() {
    const r = M.row(); const clean = r.every((s) => !s.joint || s.joint.bound);
    if (clean) gain(CHOMA.pts.row, 'row', 'gold', M.from() + M.len() / 2);
    ev({ k: 'row', face: M.face, course: M.course, clean });
    // every face of this course closed?
    if (!plan.faces.every((f) => M.rowDoneOf(f))) return ev({ k: 'otherFace' });
    if (lv === 3) { const n = M.len() >= 16 ? 4 : 3; const J = jointsOf(r); M.leadPts = Array.from({ length: n }, (_, i) => ({ at: J.length ? J[Math.min(J.length - 1, Math.round((i * (J.length - 1)) / Math.max(1, n - 1)))] : (i + 1) * M.len() / (n + 1), fill: 0, done: false })); M.lead = { i: -1, rate: 0 }; return ev({ k: 'leadNow', n }); }
    return nextCourse();
  }
  M.rowDoneOf = (f) => { const r = M.row(f); const end = r.length ? r[r.length - 1].x + r[r.length - 1].len : plan.face[f].from[M.course]; return end === plan.face[f].from[M.course] + plan.face[f].len[M.course]; };
  function nextCourse() {
    if (M.course + 1 >= plan.courses) { M.done = true; return ev({ k: 'done' }); }
    M.course++;
    for (const f of plan.faces) { const st = plan.face[f].stock[M.course]; M.heap[f].l += st[0]; M.heap[f].s += st[1]; }   // the carry-over + the new supply
    M.face = plan.faces[0];
    return ev({ k: 'course', course: M.course });
  }
  // ── level C: lead ──
  M.leadPick = (i) => { if (!M.lead || !M.leadPts[i] || M.leadPts[i].done) return null; M.lead.i = i; M.lead.rate = 0; return ev({ k: 'leadPick', i }); };
  M.leadRate = (p) => { if (!M.lead || M.lead.i < 0) return; M.lead.rate = Math.max(0, Math.min(1, p)) * CHOMA.lead.max; };
  M.leadStep = (dt) => {
    if (!M.lead || M.lead.i < 0) return; const P = M.leadPts[M.lead.i]; P.fill += M.lead.rate * dt;
    if (P.fill > CHOMA.lead.hi + 1e-9) { P.done = true; P.over = true; hurt('light', 'overflow'); M.lead.i = -1; M.lead.rate = 0; ev({ k: 'overflow' }); afterLead(); }
  };
  /** the slider back at zero */
  M.leadStop = () => {
    if (!M.lead || M.lead.i < 0) return null; const P = M.leadPts[M.lead.i]; M.lead.rate = 0;
    if (P.fill >= CHOMA.lead.lo - 1e-9) { P.done = true; gain(CHOMA.pts.lead, 'lead', 'ok', P.at); M.lead.i = -1; ev({ k: 'leadDone' }); return afterLead(); }
    return ev({ k: 'leadMore', fill: P.fill });
  };
  function afterLead() { if (M.leadPts.every((p) => p.done)) { M.lead = null; M.leadPts = []; return nextCourse(); } return null; }
  M.result = () => {
    const share = M.max ? Math.max(0, M.pts) / M.max : 0, big = M.dmg.medium + M.dmg.severe;
    const stars = !big && share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect: stars === 3 && !M.dmg.light && M.pts >= M.max };
  };
  return M;
}
