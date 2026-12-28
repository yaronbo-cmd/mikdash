/* ── u164 ── shomrim/model.js — "משמרות השומרים" (copied from Mini Metro), the pure engine. No DOM, no clock, no randomness: the
 * posts come at the level's fixed times; the same lines give the same night.
 *  · POSTS (levels.js, מידות א, א): each guard's wakefulness a ∈ [0, 1] falls by 1/sleepT a second. Below DOZE his head drops and his
 *    torch dims (the view reads it from a); at 0 he is ASLEEP: איש הר הבית comes, a tap of the stick, a puff of smoke from the garment
 *    (מידות א, ב) — one sleeper; the guard is awake again (a = 1). Three sleepers end the night.
 *  · LINES (Mini Metro's lines): a path of posts; a torch-bearer walks it back and forth; passing a post wakes it ("שלום עליך").
 *    The child pulls lines from post to post, extends them at their ends, pulls back over the last post to shorten (to nothing =
 *    the line is gone), and pulls a stretch onto a post to take it in between. A line has one bearer; more come by the watch's choice.
 *  · איש הר הבית: one figure, sent by a tap to a post. He walks there fast, waking every post he passes near (a patroller, not a
 *    firefighter), and keeps circling the post he was sent to until sent again.
 *  · THREE WATCHES (אשמורות) a night, no clock: after the 1st and the 2nd the child picks one of two — another line / another
 *    torch-bearer (to the longest line) / המסיבה (the tunnel under the Birah: בית המוקד ↔ the Mount's NW corner walked 5× faster) /
 *    a double patrol (the longest line's bearers walk ×1.8). Dawn after the 3rd: "ברקאי!".
 *  · GRADE: a whole night with 0 sleepers = מושלם, 1 = טוב, 2 = רגיל; the third sleeper ends the night (fail, free retry).
 *  · WINTER (level 3): the kohanim's three posts are up (בעלייה): a line reaches one only from its stair post, and the stairs are slow.
 */
import { POSTS, POST, TUNNEL, LEVELS, levelOf } from './levels.js';
import { way, along } from './derech.js';

export const W = 200, H = 112, DT = 1 / 30;
export const CFG = { bearer: 19, man: 30, manR: 11, doze: 0.45, stairK: 1.7, tunnelK: 0.2, fastK: 1.8, circleR: 4.5, linkMax: 120 };
export const LINE_COLS = ['#F2A43A', '#E0484A', '#3AB0A8', '#9A6AE0', '#E8D040'];

export const allowedLink = (L, a, b) => {
  if (!L.high) return true;
  const A = POST[a], B = POST[b];
  if (A.stair && b !== A.stair) return false;
  if (B.stair && a !== B.stair) return false;
  return true;
};
const isTunnel = (a, b) => (a === TUNNEL[0] && b === TUNNEL[1]) || (a === TUNNEL[1] && b === TUNNEL[0]);

/**
 * makeShomrim({ level }) → the model:
 *   startAt(postId) → { line, end } | null   (a drag begins: the line whose end it is, or a new line)
 *   drag(line, end, postId) → 'add' | 'back' | 'no'   ·   insert(line, seg, postId)   ·   endDrag(line)   ·   dropLine(line)   ·   send(postId)   ·   step()   ·   drain()
 *   choose(k)   ·   grade()   ·   stats()
 */
export function makeShomrim(o = {}) {
  const L = typeof o.level === 'object' && o.level ? o.level : levelOf(o.level || 1);
  const posts = {};
  for (const p of POSTS) posts[p.id] = { ...p, on: false, a: 1, sleeps: 0, high: !!(L.high && p.stair), since: 0 };
  const M = {
    L, posts, lines: [], maxLines: L.lines, pool: 0, tunnel: false, t: 0, watch: 0, phase: 'play', over: false, reason: null,
    sleeps: 0, scenes: 0, visits: 0, manVisits: 0, options: null, ev: [], nextLine: 1, si: 0, held: 0,
    man: { x: 100, y: 99, target: null, phase: 'idle', ang: 0 },
  };
  const sched = L.posts.slice().sort((a, b) => a.t - b.t);
  M.sched = sched;
  M.nightT = L.watchT * 3;
  const emit = (e) => M.ev.push(e);
  M.drain = () => { const e = M.ev; M.ev = []; return e; };
  /** the stretch on foot between two posts: round the walls or through a gate; the tunnel and the winter stairs are straight */
  const wayOf = (a, b) => {
    const A = posts[a], B = posts[b];
    if ((M.tunnel && isTunnel(a, b)) || A.high || B.high) return { pts: [[A.x, A.y], [B.x, B.y]], len: Math.hypot(A.x - B.x, A.y - B.y) };
    return a < b ? way(A.x, A.y, B.x, B.y) : back(way(B.x, B.y, A.x, A.y));
  };
  const back = (w) => ({ pts: w.pts.slice().reverse(), len: w.len });
  M.wayOf = wayOf;
  const segLen = (a, b) => { const A = posts[a], B = posts[b]; let l = wayOf(a, b).len; if (M.tunnel && isTunnel(a, b)) l *= CFG.tunnelK; if (A.high || B.high) l *= CFG.stairK; return l; };
  M.segLen = segLen;
  /** a line's stations' distances along it (effective units) */
  const dists = (ln) => { const d = [0]; for (let i = 1; i < ln.posts.length; i++) d.push(d[i - 1] + segLen(ln.posts[i - 1], ln.posts[i])); return d; };
  M.dists = dists;
  M.lenOf = (ln) => { const d = dists(ln); return d[d.length - 1]; };
  M.activeLines = () => M.lines.filter((l) => l.posts.length >= 2);
  M.ends = (id) => M.lines.filter((l) => l.posts.length && (l.posts[0] === id || l.posts[l.posts.length - 1] === id));
  // ── the lines ──
  M.startAt = (id) => {
    const p = posts[id]; if (!p || !p.on) return null;
    const own = M.lines.filter((l) => l.posts.length >= 2 && (l.posts[0] === id || l.posts[l.posts.length - 1] === id));
    if (own.length) { const ln = own[own.length - 1]; return { line: ln.id, end: ln.posts[0] === id ? 'head' : 'tail' }; }
    if (M.lines.length >= M.maxLines) return null;
    const used = new Set(M.lines.map((l) => l.col));
    let col = 0; while (used.has(col)) col++;
    const ln = { id: M.nextLine++, col, posts: [id], bearers: [], fast: false, extra: 0 };
    M.lines.push(ln); emit({ k: 'lineNew', line: ln.id });
    return { line: ln.id, end: 'tail' };
  };
  const lineOf = (id) => M.lines.find((l) => l.id === id);
  M.lineOf = lineOf;
  function staff(ln) {
    // a line of two posts or more walks with 1 + extra bearers, evenly spread on it
    const want = ln.posts.length >= 2 ? 1 + ln.extra : 0;
    while (ln.bearers.length < want) { const E = M.lenOf(ln), k = ln.bearers.length; ln.bearers.push({ d: k ? E * (k % 2 ? 1 : 0.5) : 0, dir: k % 2 ? -1 : 1 }); }
    while (ln.bearers.length > want) ln.bearers.pop();
  }
  M.drag = (lid, end, id) => {
    const ln = lineOf(lid), p = posts[id]; if (!ln || !p || !p.on) return 'no';
    const ps = ln.posts, tip = end === 'head' ? ps[0] : ps[ps.length - 1], prev = end === 'head' ? ps[1] : ps[ps.length - 2];
    if (id === tip) return 'no';
    if (id === prev) {   // back over the last post: shorten
      const l0 = segLen(tip, prev);
      if (end === 'head') { ps.shift(); for (const b of ln.bearers) b.d = Math.max(0, b.d - l0); } else ps.pop();
      clampB(ln); if (ps.length < 2) { ln.bearers.length = 0; } emit({ k: 'lineBack', line: ln.id });
      return 'back';
    }
    if (ps.includes(id) || !allowedLink(L, tip, id)) return 'no';
    const l = segLen(tip, id);
    if (end === 'head') { ps.unshift(id); for (const b of ln.bearers) b.d += l; } else ps.push(id);
    staff(ln); clampB(ln); emit({ k: 'lineAdd', line: ln.id, post: id });
    return 'add';
  };
  /** a stretch of a line pulled onto a post: the post goes in between (Mini Metro's bend) → bool */
  M.insert = (lid, seg, id) => {
    const ln = lineOf(lid), p = posts[id]; if (!ln || !p || !p.on || ln.posts.includes(id)) return false;
    const a = ln.posts[seg], b = ln.posts[seg + 1]; if (a == null || b == null || !allowedLink(L, a, id) || !allowedLink(L, id, b)) return false;
    const D = dists(ln), add = segLen(a, id) + segLen(id, b) - segLen(a, b);
    ln.posts.splice(seg + 1, 0, id);
    for (const bb of ln.bearers) if (bb.d > D[seg + 1] - 1e-6) bb.d += add; else if (bb.d > D[seg]) bb.d = D[seg] + (bb.d - D[seg]) * (segLen(a, id) / Math.max(1e-6, D[seg + 1] - D[seg]));
    clampB(ln); emit({ k: 'lineAdd', line: ln.id, post: id });
    return true;
  };
  /** the drag ended: a line left with one post is no line */
  M.endDrag = (lid) => { const ln = lineOf(lid); if (ln && ln.posts.length < 2) M.dropLine(lid, true); };
  M.dropLine = (lid, quiet) => {
    const i = M.lines.findIndex((l) => l.id === lid); if (i < 0) return false;
    const ln = M.lines[i]; M.pool += ln.extra; M.lines.splice(i, 1);
    if (!quiet) emit({ k: 'lineDrop', line: lid });
    return true;
  };
  function clampB(ln) { const E = M.lenOf(ln); for (const b of ln.bearers) b.d = Math.max(0, Math.min(E, b.d)); }
  /** the bearer's place on the screen: { x, y, seg, f, under (in the tunnel) } */
  M.posOn = (ln, d) => {
    const ps = ln.posts; let acc = 0;
    for (let i = 1; i < ps.length; i++) {
      const l = segLen(ps[i - 1], ps[i]);
      if (d <= acc + l || i === ps.length - 1) {
        const f = l > 0 ? Math.max(0, Math.min(1, (d - acc) / l)) : 0, q = along(wayOf(ps[i - 1], ps[i]), f);
        return { x: q.x, y: q.y, an: q.an, seg: i - 1, f, under: M.tunnel && isTunnel(ps[i - 1], ps[i]) && f > 0.06 && f < 0.94 };
      }
      acc += l;
    }
    const A = posts[ps[0]]; return { x: A.x, y: A.y, an: 0, seg: 0, f: 0, under: false };
  };
  // ── איש הר הבית ──
  M.send = (id) => {
    const p = posts[id]; if (!p || !p.on || M.phase !== 'play') return false;
    M.man.target = id; M.man.phase = 'walk'; M.man.way = way(M.man.x, M.man.y, p.x, p.y); M.man.gone = 0; emit({ k: 'send', id });
    return true;
  };
  function wake(p, by) {
    const dozing = p.a < CFG.doze;
    p.a = 1; M.visits++; if (by === 'man') M.manVisits++;
    emit({ k: 'visit', id: p.id, by, dozing });
  }
  function end(why) { if (M.over) return; M.over = true; M.phase = 'over'; M.reason = why; emit({ k: 'over', why, sleeps: M.sleeps, watch: M.watch }); }
  M.step = () => {
    if (M.phase !== 'play') return;
    const dt = DT; M.t += dt;
    while (M.si < sched.length && sched[M.si].t <= M.t) { const p = posts[sched[M.si++].id]; p.on = true; p.a = 1; p.since = M.t; emit({ k: 'post', id: p.id }); }
    // the bearers
    for (const ln of M.lines) {
      if (ln.posts.length < 2) continue;
      staff(ln);
      const D = dists(ln), E = D[D.length - 1], v = CFG.bearer * (ln.fast ? CFG.fastK : 1) * dt;
      for (const b of ln.bearers) {
        // the stretch walked this step (a bounce at an end walks to the end and back): every station inside it is passed
        const d0 = b.d, ivs = [];
        let d1 = d0 + b.dir * v;
        if (d1 >= E) { ivs.push([d0, E]); d1 = Math.max(0, 2 * E - d1); ivs.push([d1, E]); b.dir = -1; }
        else if (d1 <= 0) { ivs.push([0, d0]); d1 = Math.min(E, -d1); ivs.push([0, d1]); b.dir = 1; }
        else ivs.push([Math.min(d0, d1), Math.max(d0, d1)]);
        b.d = d1;
        for (let i = 0; i < D.length; i++) {
          if (!ivs.some(([lo, hi]) => D[i] >= lo - 1e-6 && D[i] <= hi + 1e-6)) continue;
          const p = posts[ln.posts[i]];
          if (p.on && (M.t - (p.lastB || -9) > 0.4 || p.a < 0.98)) { p.lastB = M.t; wake(p, 'bearer'); }
        }
      }
    }
    // the man of the Mount
    const m = M.man;
    if (m.target) {
      const p = posts[m.target];
      if (m.phase === 'walk') {
        m.gone += CFG.man * dt;
        const q = along(m.way, m.gone / Math.max(1e-6, m.way.len)); m.x = q.x; m.y = q.y; m.an = q.an;
        if (m.way.len - m.gone <= CFG.circleR) { m.phase = 'stay'; m.ang = Math.atan2(m.y - p.y, m.x - p.x) || 0; }
      }
      if (m.phase === 'stay') { m.ang += (CFG.man * 0.25 / CFG.circleR) * dt; m.x = p.x + Math.cos(m.ang) * CFG.circleR; m.y = p.y + Math.sin(m.ang) * CFG.circleR; }
    }
    for (const p of Object.values(posts)) {
      if (!p.on) continue;
      if (Math.hypot(p.x - m.x, p.y - m.y) <= CFG.manR) { if (p.a < 0.97) wake(p, 'man'); else p.a = 1; continue; }
      const a0 = p.a; p.a -= dt / L.sleepT;
      if (a0 >= CFG.doze && p.a < CFG.doze) emit({ k: 'doze', id: p.id });
      if (p.a <= 0) {
        p.a = 1; p.sleeps++; M.sleeps++;
        const first = M.scenes === 0; M.scenes++;
        if (first) { m.x = p.x + CFG.circleR; m.y = p.y; m.target = p.id; m.phase = 'stay'; m.ang = 0; }   // he came: the stick, the smoke
        emit({ k: 'sleep', id: p.id, first, n: M.sleeps });
        if (M.sleeps >= 3) { end('sleep'); return; }
      }
    }
    // the watches
    const w = Math.floor(M.t / L.watchT);
    if (w > M.watch) {
      M.held = M.watch + 1;
      if (M.watch >= 2) { M.watch = 3; end('dawn'); return; }
      M.phase = 'choose';
      M.options = M.watch === 0 ? ['line', 'bearer'] : (!M.tunnel && posts[TUNNEL[0]].on && posts[TUNNEL[1]].on ? ['tunnel', 'double'] : ['bearer', 'double']);
      emit({ k: 'watchEnd', watch: M.watch, options: M.options.slice() });
    }
  };
  const longest = () => { let best = null, bl = -1; for (const ln of M.activeLines()) { const l = M.lenOf(ln) / (1 + ln.extra) * (ln.fast ? 1 / CFG.fastK : 1); if (l > bl) { bl = l; best = ln; } } return best; };
  M.choose = (k) => {
    if (M.phase !== 'choose' || !M.options.includes(k)) return false;
    let target = null;
    if (k === 'line') M.maxLines++;
    else if (k === 'bearer') { target = longest(); if (target) target.extra++; else M.pool++; }
    else if (k === 'tunnel') M.tunnel = true;
    else if (k === 'double') { target = longest() ; if (target) target.fast = true; }
    M.watch++; M.phase = 'play'; M.options = null;
    emit({ k: 'chose', up: k, line: target ? target.id : null, watch: M.watch });
    return true;
  };
  // a new line takes a bearer from the pool when there is one
  const _start = M.startAt;
  M.startAt = (id) => { const r = _start(id); if (r && M.pool > 0) { const ln = lineOf(r.line); if (ln && ln.posts.length === 1) { ln.extra += M.pool; M.pool = 0; } } return r; };
  M.finish = () => end('stop');
  M.grade = () => (M.reason === 'dawn' ? (M.sleeps === 0 ? 'perfect' : M.sleeps === 1 ? 'good' : 'ok') : 'fail');
  M.stats = () => ({ sleeps: M.sleeps, watch: Math.min(3, M.reason === 'dawn' ? 3 : M.watch + (M.reason ? 0 : 0)), held: M.reason === 'dawn' ? 3 : M.held, visits: M.visits, manVisits: M.manVisits, lines: M.activeLines().length, posts: Object.values(posts).filter((p) => p.on).length });
  return M;
}
export { LEVELS, POSTS, POST };
