/* ── build 165 ── h165/m165-choma.js — minigame ג "חומת הענקים", the rules exactly as docs/specs/shlav-01-he.md v7 §5.
 * Pure: the view swings the crane and lands the stone (where, how fast, in the swing or not) and slides it to lock; the model keeps the
 * rows, the pile, the joints and the score. Units: a row's unit (5 amot); positions from the row's left end.
 *  · A JOINT = the contact plane of two neighbouring stones. TIED when it is ≥ 1 unit from every joint of the course below (the first
 *    course over the true foundation: all tied). Tied = 20, "ננעל!". Open = the physical answer (the view: shiver, hair crack, dust).
 *  · 3 open joints stacked (the same position in 3 courses running) = the top course slips (medium, once a course).
 *  · A course closed with no open joint and no stone asked from the caravan = 40, the gold wave.
 *  · A landing in the swing = 20. Undo (a tap on the last stone) = back to the pile, free (its points go back too).
 *  · THE PILE: course 1 = 3 long + 6 short (with "my stone"); each next course 3 long more, the shorts topped up to 6; longs over 5 wait
 *    in the caravan (never lost) and come down when there is room. Asking the caravan for a stone (long or short) = always possible; that
 *    course has no 40.
 *  · LEVEL B, the corner: two faces; odd course face A 8 from unit 0 and face B 7 from unit 1 (the head of A covers B's unit 0), even
 *    course the other way. The joint at a face's start (unit 1) is a joint like any other. The left hand's arrow turns the face.
 *  · LEVEL C: the tie stone (a face of 1 unit, 3 deep into the fill). Pressure points on the course's base (the configuration, + every
 *    open joint of the course below, + every cell where earth touched the wall). A tie that covers one = 20, the bulge calms. A course
 *    closed with an uncovered point = the bulge stays (medium).
 *  Positions are integers: the view snaps the landing to the nearest unit and the slide locks to the neighbour. */
const TNU = (() => { try { return new URLSearchParams(location.search).get('tnufa') !== '0'; } catch (e) { return true; } })();
import { cfgOf } from './cfg165.js';

export const CH = { pts: { swing: 20, tie: 20, course: 40, press: 20 }, longCap: 5, longIn: 3, shorts: 6, len: { S: 2, L: 3, T: 1 } };

/** the rows of a course: level A/C one row of `len`; level B the corner's two faces */
export function rowsOf(C, lv, k) {
  if (lv !== 2) return [{ face: 'A', start: 0, len: C.len }];
  const [a, b] = C.faces, odd = k % 2 === 0;           // course index 0 = the first (odd) course
  return odd ? [{ face: 'A', start: 0, len: a }, { face: 'B', start: 1, len: b }]
    : [{ face: 'A', start: 1, len: b }, { face: 'B', start: 0, len: a }];
}
/** the joints of a row given its stones (sorted [{s,len}]), absolute positions; the start joint when the row starts past 0 */
export function jointsOf(row, stones) {
  const J = []; if (row.start > 0 && stones.some((t) => t.s === row.start)) J.push(row.start);
  const xs = [...stones].sort((p, q) => p.s - q.s);
  for (let i = 1; i < xs.length; i++) if (xs[i - 1].s + xs[i - 1].len === xs[i].s) J.push(xs[i].s);
  return J;
}
export const tied = (p, below) => below.every((q) => Math.abs(p - q) >= 1);

export function makeCh({ lv = 1, region = 'sw', cfg = 0, mine = null, extraPress = [] } = {}) {
  const C = cfgOf('choma', lv, cfg);
  let uid = 0;
  const stone = (len, o = {}) => ({ id: o.id || ('c' + (++uid)), len, q: o.q || 'sharp', mine: !!o.mine, scratches: o.scratches | 0 });
  const M = { lv, region, C, events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 },
    k: 0, row: 0, rows: [], placed: [], pile: [], caravan: { L: 0 }, asked: false, wall: [], open: [], press: [], covered: {}, done: false,
    perfectCourses: 0, slipped: 0, bulges: 0, mine: null, signed: false };
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n) => { M.pts += n; return n; };
  const hurt = (level, why) => { M.dmg[level]++; ev({ k: 'damage', level, why }); };
  const baseOf = (face) => (lv === 2 ? (C.base[face] || []) : C.base);
  /** the joints of the course below a row's face */
  M.below = (face) => (M.k === 0 ? baseOf(face) : M.wall[M.k - 1].joints[face] || []);
  /** the first course over the true foundation: everything tied */
  const foundation = (face) => M.k === 0 && baseOf(face).length === 0;
  function fillPile() {
    const shorts = M.pile.filter((t) => t.len === 2).length;
    for (let i = shorts; i < CH.shorts; i++) M.pile.push(stone(2));
    let longs = M.pile.filter((t) => t.len === 3).length; M.caravan.L += CH.longIn - (M.k === 0 && longs ? longs : 0);
    while (longs < CH.longCap && M.caravan.L > 0) { M.pile.push(stone(3)); longs++; M.caravan.L--; }
    if (lv === 3) { M.pile = M.pile.filter((t) => t.len !== 1); for (let i = 0; i <= M.press.length; i++) M.pile.push(stone(1)); }
  }
  function startCourse() {
    M.rows = rowsOf(C, lv, M.k); M.row = 0; M.placed = M.rows.map(() => []); M.asked = false; M.covered = {};
    if (lv === 3) {
      const P = new Set((C.press[M.k] || []));
      if (M.k > 0) for (const p of M.wall[M.k - 1].open) if (p < C.len) P.add(p);
      if (M.k === 0) for (const u of extraPress) if (u >= 0 && u < C.len) P.add(u);
      M.press = [...P].sort((a, b) => a - b);
      M.max += CH.pts.press * M.press.length;
      ev({ k: 'press', at: [...M.press] });
    } else M.press = [];
    fillPile();
    M.max += CH.pts.course;
    ev({ k: 'course', n: M.k });
  }
  /** the first course: "my stone" is in the pile */
  if (mine) { const t = stone(mine.len, { id: mine.id, q: mine.q, mine: true, scratches: mine.scratches }); M.mine = t; M.pile.push(t); }
  startCourse();
  M.cur = () => M.rows[M.row];
  /** level B: the left hand's arrow turns the face */
  M.turn = () => { if (lv !== 2) return false; M.row = (M.row + 1) % M.rows.length; ev({ k: 'turn', face: M.cur().face }); return true; };
  /** the gaps of the current row: [a, b) */
  M.gaps = (r = M.row) => {
    const row = M.rows[r], xs = [...M.placed[r]].sort((p, q) => p.s - q.s), G = []; let x = row.start;
    for (const t of xs) { if (t.s > x) G.push([x, t.s]); x = t.s + t.len; }
    if (x < row.start + row.len) G.push([x, row.start + row.len]); return G;
  };
  const lens = () => (lv === 3 ? [1, 2, 3] : [2, 3]);
  const fillable = (w) => w === 0 || lens().some((l) => l <= w && (w - l === 0 || fillable(w - l)));
  /** where a stone of `len` would lock: it lands with its left end near `x` (units), slides by `dir` (−1 left, 1 right) to a neighbour */
  M.lockAt = (len, x, dir = -1) => {
    const s0 = Math.round(x);
    const g = M.gaps().find(([a, b]) => s0 + len > a && s0 < b) || M.gaps().reduce((best, G) => (!best || Math.abs((G[0] + G[1]) / 2 - x) < Math.abs((best[0] + best[1]) / 2 - x) ? G : best), null);
    if (!g || g[1] - g[0] < len) return null;
    // ── tnufa ── (ירון 23.12: "כל אבן שנופלת מיושרת לצד… רוצה שתי וערב") the stone lands WHERE the child lowered it (to the unit), no
    //  slide to its neighbour, as long as the gaps it leaves on both sides can still be filled from the pile; only then the old lock.
    //  ?tnufa=0 = build 165's slide.
    if (TNU) { const here = Math.max(g[0], Math.min(g[1] - len, s0)); if (fillable(here - g[0]) && fillable(g[1] - here - len)) return here; }
    const s = dir > 0 ? g[1] - len : g[0];
    if (!fillable(g[1] - g[0] - len)) {
      const alt = dir > 0 ? g[0] : g[1] - len;
      return fillable(g[1] - g[0] - len) ? alt : null;
    }
    return s;
  };
  /** the hook takes a stone from the pile (the view: the stone the child tapped) */
  M.take = (id) => M.pile.find((t) => t.id === id) || null;
  /** the stone lands and locks. o.swing = landed in the swing (the view decides by its sway) */
  M.place = (id, x, dir = -1, o = {}) => {
    if (M.done) return { ok: false, why: 'done' };
    const t = M.take(id); if (!t) return { ok: false, why: 'pile' };
    const s = M.lockAt(t.len, x, dir); if (s == null) return { ok: false, why: 'gap' };
    M.pile.splice(M.pile.indexOf(t), 1);
    const row = M.cur(), rec = { ...t, s, row: M.row, got: 0, max: 0, joints: [] };
    const before = jointsOf(row, M.placed[M.row]);
    M.placed[M.row].push(rec);
    const after = jointsOf(row, M.placed[M.row]);
    // build 165 rule 67 (Gemini): the swing is a bonus ABOVE the ceiling, so a patient builder who waits for the sway still reaches 3 stars
    if (o.swing) { rec.got += gain(CH.pts.swing); ev({ k: 'score', why: 'swing', pts: CH.pts.swing, grade: 'good' }); }
    const below = M.below(row.face), found = foundation(row.face);
    for (const p of after.filter((p) => !before.includes(p))) {
      rec.joints.push(p); rec.max += CH.pts.tie; M.max += CH.pts.tie;
      if (found || tied(p, below)) { rec.got += gain(CH.pts.tie); ev({ k: 'score', why: 'tie', pts: CH.pts.tie, grade: 'good', at: p }); ev({ k: 'locked', at: p }); }
      else ev({ k: 'open', at: p });
    }
    if (lv === 3 && t.len === 1 && M.press.includes(s) && !M.covered[s]) {
      M.covered[s] = rec.id; rec.cover = s; rec.got += gain(CH.pts.press); ev({ k: 'score', why: 'press', pts: CH.pts.press, grade: 'gold', at: s }); ev({ k: 'calm', at: s });
    }
    if (t.q === 'jag') ev({ k: 'jagSlide', id: t.id });
    ev({ k: 'placed', id: t.id, s, len: t.len, row: M.row });
    M.last = rec;
    rowFull();
    return { ok: true, s };
  };
  /** undo: a tap on the last stone takes it back to the pile, free */
  M.undo = () => {
    const rec = M.last; if (!rec || M.done) return false;
    const A = M.placed[rec.row]; const i = A.indexOf(rec); if (i < 0) return false;
    A.splice(i, 1); M.pts -= rec.got; M.max -= rec.max; if (rec.cover != null) delete M.covered[rec.cover];
    M.pile.push({ id: rec.id, len: rec.len, q: rec.q, mine: rec.mine, scratches: rec.scratches }); M.last = null; ev({ k: 'undo', id: rec.id });
    return true;
  };
  /** the backup: a stone from the caravan (the course loses its 40) */
  M.ask = (len) => {
    if (M.done) return null; M.asked = true;
    let t; if (len === 3 && M.caravan.L > 0) M.caravan.L--;
    t = stone(len); M.pile.push(t); ev({ k: 'caravan', id: t.id, len }); return t;
  };
  function rowFull() {
    const full = (r) => M.gaps(r).length === 0;
    if (!full(M.row)) return;
    const nxt = M.rows.findIndex((_, r) => !full(r));
    if (nxt >= 0) { M.row = nxt; ev({ k: 'turn', face: M.cur().face }); return; }
    closeCourse();
  }
  function closeCourse() {
    const joints = {}, open = [];
    M.rows.forEach((row, r) => {
      const J = jointsOf(row, M.placed[r]); joints[row.face] = J;
      if (!foundation(row.face)) for (const p of J) if (!tied(p, M.below(row.face))) open.push(row.face === 'A' ? p : 100 + p);
    });
    const course = { joints, open, stones: M.placed.flat().map((t) => ({ id: t.id, s: t.s, len: t.len, row: t.row, q: t.q, mine: t.mine, scratches: t.scratches })) };
    // three open joints stacked: the top course slips
    if (M.k >= 2) {
      const a = M.wall[M.k - 1].open, b = M.wall[M.k - 2].open;
      if (open.some((p) => a.some((q) => Math.abs(p - q) <= 0.5) && b.some((q) => Math.abs(p - q) <= 0.5))) { M.slipped++; hurt('medium', 'slip'); course.slip = true; }
    }
    if (lv === 3) {
      const un = M.press.filter((u) => !M.covered[u]);
      if (un.length) { M.bulges++; hurt('medium', 'bulge'); course.bulge = un; }
    }
    if (!open.length && !M.asked) { M.perfectCourses++; ev({ k: 'score', why: 'course', pts: gain(CH.pts.course), grade: 'gold' }); ev({ k: 'goldWave', n: M.k }); }
    M.wall.push(course); M.last = null;
    ev({ k: 'courseDone', n: M.k, open: open.length });
    M.k++;
    if (M.k >= C.courses) { M.done = true; ev({ k: 'wallDone' }); return; }
    startCourse();
  }
  /** the third landing that rose back: the stone is scratched (light) */
  M.scratch = () => { hurt('light', 'scratch'); };
  /** level B's finish at the corner: the lead poured into the iron clamp's slot, stopped at k (0..1.2): 0.9–1 = a silver shine */
  M.lead = (k) => { if (M.leadDone) return null; M.leadDone = true; const ok = k >= 0.9 && k <= 1.0; if (ok) ev({ k: 'leadOk' }); else if (k > 1.0) hurt('light', 'overflow'); return ok; };
  /** the signature stone: the chisel round "my stone" (after its course closed) */
  M.sign = () => { if (M.signed || !M.mine || !M.wall.some((c) => c.stones.some((t) => t.mine))) return false; M.signed = true; ev({ k: 'signed', id: M.mine.id }); return true; };
  M.result = () => {
    const share = M.max ? Math.min(1, M.pts / M.max) : 0, big = M.dmg.medium + M.dmg.severe;
    const stars = !M.done ? 0 : !big && share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect: stars === 3 && !M.dmg.light && M.perfectCourses === C.courses,
      wall: M.wall.map((c) => ({ joints: c.joints, open: c.open, stones: c.stones })), courses: M.wall.length, perfectCourses: M.perfectCourses,
      openJoints: M.wall.reduce((n, c) => n + c.open.length, 0) };
  };
  return M;
}

/** the solver (unit tests, the robot): every way to fill the courses with every joint tied, from the real pile. Returns the distinct
 * geometric joint arrangements (a string per whole wall) up to `cap`. */
export function solveCh(lv, cfg, { cap = 50, mineLen = 2, full = false } = {}) {
  const C = cfgOf('choma', lv, cfg), out = new Map();
  const lensAll = lv === 3 ? [1, 2, 3] : [2, 3];
  function rowFills(row, below, found, press, stock) {
    // sequences of lengths filling the row; every joint tied; level C every pressure unit covered by a tie
    const R = [];
    (function rec(x, seq, used) {
      if (R.length > 400) return;
      if (x === row.start + row.len) { R.push({ seq: [...seq], used: { ...used } }); return; }
      for (const l of lensAll) {
        if (x + l > row.start + row.len) continue;
        if ((used[l] | 0) + 1 > (stock[l] | 0)) continue;
        const joint = x > row.start || row.start > 0 ? x : null;
        if (joint != null && !found && !tied(joint, below)) continue;
        if (press.some((u) => u >= x && u < x + l && !(l === 1 && u === x))) continue;
        seq.push(l); used[l] = (used[l] | 0) + 1; rec(x + l, seq, used); seq.pop(); used[l]--;
      }
    })(row.start, [], {});
    return R;
  }
  (function course(k, longs, caravan, prev, key, seqs) {
    if (out.size >= cap) return;
    if (k === C.courses) { if (!out.has(key)) out.set(key, seqs); return; }
    let L = longs, car = caravan + CH.longIn; while (L < CH.longCap && car > 0) { L++; car--; }
    const rows = rowsOf(C, lv, k);
    const press = lv === 3 ? [...new Set([...(C.press[k] || [])])] : [];
    const stock = { 1: press.length + 1, 2: CH.shorts + (k === 0 && mineLen === 2 ? 0 : 0), 3: L };
    // rows one after the other share the stock
    (function rowAt(r, st, joints, accKey, rs) {
      if (out.size >= cap) return;
      if (r === rows.length) {
        const usedL = L - st[3];
        return course(k + 1, L - usedL, car, joints, key + '|' + accKey, [...seqs, rs]);
      }
      const row = rows[r], below = k === 0 ? (lv === 2 ? (C.base[row.face] || []) : C.base) : prev[row.face];
      const found = k === 0 && below.length === 0;
      for (const f of rowFills(row, below, found, r === 0 ? press : [], st)) {
        const J = []; let x = row.start; f.seq.forEach((l, i) => { if (i > 0 || row.start > 0) J.push(x); x += l; });
        const st2 = { ...st }; for (const l of [1, 2, 3]) st2[l] = (st[l] | 0) - (f.used[l] | 0);
        rowAt(r + 1, st2, { ...joints, [row.face]: J }, accKey + row.face + J.join(','), [...rs, f.seq]);
      }
    })(0, stock, {}, '', []);
  })(0, 0, 0, null, '', []);
  return full ? [...out].map(([key, seqs]) => ({ key, seqs })) : [...out.keys()];
}
