// ── u142 ── tools/p142-chevel-measure.mjs — "חבל המידה": how far a SENSIBLE scripted child gets on each of the 12 levels.
// The player (below) plays like a careful human: from his land he goes out in a medium loop on the side away from the nearest head,
// heads home at once when a head comes near his rope (the head's distance to the rope ≤ his own way home + a margin), and cuts an
// opponent's rope when he reaches it clearly before its owner reaches his land and his own way home stays safe. It steers only through
// M.input(angle) (the same input as the thumb stick), every step, toward the next cell of its own BFS path.
// Player variation per seed: loop length/width, the safety margin, how eager it is to cut, its reaction time (0.10–0.25 s).
//   node tools/p142-chevel-measure.mjs [runs=20] [capSeconds=300] [levels=1-12]
import { makeChevel, N } from '../src/game/ulam/chevel/model.js';

const RUNS = +(process.argv[2] || 20), CAP = +(process.argv[3] || 300);
const LVS = (process.argv[4] || '1-12').split('-').map(Number);
const DIRS4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function smartPlayer(M, seed) {
  const R = rng(seed * 7919 + 13);
  const P = {
    L: 7 + Math.floor(R() * 5), W: 6 + Math.floor(R() * 5),        // a loop's length out and width across (cells)
    margin: 3 + R() * 3,                                            // cells of safety between a head and my rope
    cut: 0.4 + R() * 0.6,                                           // how eager to cut a rope
    react: Math.round((0.10 + R() * 0.15) * 60),                    // steps between decisions
  };
  const { free } = M.map, owner = M.owner, trail = M.trail, me = M.player;
  const cx = (c) => c % N, cy = (c) => (c / N) | 0;
  const vis = new Int32Array(N * N), prev = new Int32Array(N * N), q = new Int32Array(N * N); let stamp = 0;
  // BFS from my head to a goal predicate, around blocked cells and my own trail (and the cells next to it, where it can)
  function bfs(goal, avoidNear) {
    stamp++; const s = me.cell; let h = 0, t = 0; q[t++] = s; vis[s] = stamp; prev[s] = -1;
    const near = new Set();
    if (avoidNear) for (let i = 0; i < me.trail.length - 2; i++) { const c = me.trail[i]; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const n = c + dy * N + dx; if (owner[n] !== 0) near.add(n); } }
    while (h < t) {
      const c = q[h++];
      if (c !== s && goal(c)) { const p = []; for (let x = c; x !== s; x = prev[x]) p.push(x); return p.reverse(); }
      const x = cx(c), y = cy(c);
      for (const [dx, dy] of DIRS4) {
        const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
        const n = ny * N + nx; if (vis[n] === stamp || !free[n] || trail[n] === 0 || (near.has(n) && !goal(n))) continue;
        vis[n] = stamp; prev[n] = c; q[t++] = n;
      }
    }
    return avoidNear ? bfs(goal, false) : null;
  }
  const homePath = () => bfs((c) => owner[c] === 0, true);
  const d = (a, b) => Math.hypot(cx(a) - cx(b), cy(a) - cy(b));
  let plan = null, path = null, mode = 'idle', k = 0;
  const others = () => M.kohanim.filter((o) => o.id && o.alive);
  function nearestHead() { let best = null, bd = 1e9; for (const o of others()) { const dd = d(o.cell, me.cell); if (dd < bd) { bd = dd; best = o; } } return { o: best, dist: bd }; }
  function newLoop() {
    // the side away from the nearest head: of 8 headings, the one with the most unowned free cells in the loop's box and the farthest
    // from every head (a small random tie-break: a child is not a machine)
    const heads = others();
    let best = null, bs = -1e9;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * Math.PI, dx = Math.cos(a), dy = Math.sin(a);
      for (const side of [1, -1]) {
        const sx = -dy * side, sy = dx * side;
        // the exit: walk from my head along the heading to my land's border
        let x = me.x, y = me.y, steps = 0;
        while (steps < 40) { const c = Math.floor(y) * N + Math.floor(x); if (!(c >= 0 && free[c] && owner[c] === 0)) break; x += dx; y += dy; steps++; }
        const pts = [[x + dx * P.L, y + dy * P.L], [x + dx * P.L + sx * P.W, y + dy * P.L + sy * P.W], [x + sx * P.W, y + sy * P.W]];
        let gain = 0, ok = true;
        for (let u = 0; u <= P.L; u += 2) for (let v = 0; v <= P.W; v += 2) { const c = Math.floor(y + dy * u + sy * v) * N + Math.floor(x + dx * u + sx * v); if (c < 0 || c >= N * N) { ok = false; continue; } if (free[c] && owner[c] !== 0) gain++; else if (!free[c]) gain -= 0.5; }
        if (!ok) gain *= 0.5;
        let danger = 0; for (const o of heads) for (const [px, py] of pts) danger = Math.max(danger, 30 - Math.hypot(cx(o.cell) - px, cy(o.cell) - py));
        const s = gain - danger * 1.5 + R() * 2 - steps * 0.3;
        if (s > bs) { bs = s; best = pts.map(([px, py]) => { const c = Math.floor(py) * N + Math.floor(px); return c >= 0 && c < N * N && free[c] ? c : -1; }); }
      }
    }
    return best && best.every((c) => c >= 0) ? { wps: best, i: 0 } : null;
  }
  function unsafe() {
    if (!me.trail.length) return false;
    const hp = homePath(), myHome = hp ? hp.length : 99;
    for (const o of others()) {
      const sp = o.speed / me.speed;
      let dd = 1e9; for (let i = 0; i < me.trail.length; i += 2) dd = Math.min(dd, d(o.cell, me.trail[i])); dd = Math.min(dd, d(o.cell, me.cell));
      if (dd / sp <= myHome + P.margin) return true;
    }
    return false;
  }
  function cutTarget() {
    if (R() > P.cut) return -1;
    const myHome = me.trail.length ? (homePath() || []).length : 0;
    let best = -1, bd = 1e9;
    for (const o of others()) {
      if (!o.trail.length) continue;
      const theirHome = (() => { let m = 1e9; for (let c = 0; c < N * N; c += 1) if (owner[c] === o.id) { const v = d(o.cell, c); if (v < m) m = v; } return m; })();
      for (const c of o.trail) { const dd = d(me.cell, c); if (dd < 14 && dd + 2 < theirHome && dd + myHome < 22 && dd < bd) { bd = dd; best = c; } }
    }
    return best;
  }
  function decide() {
    if (me.trail.length && unsafe()) { mode = 'home'; plan = null; path = homePath(); return; }
    const ct = cutTarget();
    if (ct >= 0) { const p = bfs((c) => c === ct, false); if (p) { mode = 'cut'; path = p; return; } }
    if (mode === 'cut') { mode = me.trail.length ? 'home' : 'idle'; }
    if (!me.trail.length && owner[me.cell] === 0 && (mode !== 'loop' || !plan)) { plan = newLoop(); mode = plan ? 'loop' : 'idle'; }
    if (mode === 'loop' && plan) {
      while (plan.i < 3 && d(me.cell, plan.wps[plan.i]) <= 1.5) plan.i++;
      if (plan.i >= 3) { plan = null; mode = 'home'; }
      else { const tgt = plan.wps[plan.i]; path = bfs((c) => c === tgt, true); if (!path) { plan = null; mode = 'home'; } }
    }
    if (mode === 'home') { path = homePath(); if (!me.trail.length && owner[me.cell] === 0) mode = 'idle'; }
    if (mode === 'idle' && !path) { plan = newLoop(); if (plan) mode = 'loop'; }
  }
  return {
    P,
    step() {
      if (k++ % P.react === 0) decide();
      if (mode === 'home' && !me.trail.length && owner[me.cell] === 0) { mode = 'idle'; plan = null; path = null; decide(); }
      if (!path || !path.length) { M.input(null); return; }
      let j = path.indexOf(me.cell); if (j >= 0) path = path.slice(j + 1);
      if (!path.length) { M.input(null); return; }
      const n = path[Math.min(path.length - 1, 1)];
      M.input(Math.atan2(cy(n) + 0.5 - me.y, cx(n) + 0.5 - me.x));
    },
  };
}

export function playOnce(level, seed, cap = CAP) {
  const M = makeChevel({ level });
  const pl = smartPlayer(M, seed);
  const steps = cap * 60;
  while (!M.over && M.steps < steps) { pl.step(); M.step(); }
  return { peak: M.peak, grade: M.grade(), over: M.over || 'cap', t: M.t };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = [];
  for (let lv = LVS[0]; lv <= (LVS[1] || LVS[0]); lv++) {
    const g = { fail: 0, ok: 0, good: 0, perfect: 0 }, peaks = [], how = { caught: 0, cap: 0, full: 0 };
    const t0 = Date.now();
    for (let s = 1; s <= RUNS; s++) { const r = playOnce(lv, s); g[r.grade]++; peaks.push(r.peak); how[r.over] = (how[r.over] || 0) + 1; }
    peaks.sort((a, b) => a - b);
    const atLeast = (k) => ['ok', 'good', 'perfect'].slice(['ok', 'good', 'perfect'].indexOf(k)).reduce((a, x) => a + g[x], 0);
    const row = { level: lv, runs: RUNS, fail: g.fail, ok: g.ok, good: g.good, perfect: g.perfect, okPlus: `${Math.round(100 * atLeast('ok') / RUNS)}%`, goodPlus: `${Math.round(100 * atLeast('good') / RUNS)}%`, medianPeak: peaks[RUNS >> 1].toFixed(1), maxPeak: peaks[RUNS - 1].toFixed(1), caught: how.caught, cap: how.cap, sec: ((Date.now() - t0) / 1000).toFixed(0) };
    out.push(row); console.log(JSON.stringify(row));
  }
}
