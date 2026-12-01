/* ── u142 ── chevel/model.js — "חבל המידה" (copied from Paper.io 2), the pure engine. No DOM. Deterministic: a fixed 60 steps per
 * second and the level's seeded generator, so the same seed and the same inputs give the same game (docs/specs/mischakei-beinayim-he.md
 * v4 §5.1–§5.3).
 *  · THE GRID: 96×96; the plaza = the cells whose centre lies within radius 48 of (48,48). Per cell: owner (−1 / kohen id), trail
 *    (−1 / kohen id), blocked (pillar disc r 2, the two-row wall y = 48–49 with its gap), stone (a stumbling stone).
 *  · MOVEMENT: continuous (x, y in cell units; the head is in cell (floor x, floor y)); 8 cells/s (hunters on levels 10–12: 8.5, level 1's
 *    opponents 7); the heading turns toward the wanted one at most 300°/s. A move into a cell that is not free slides along it (the
 *    axis component that stays free); a diagonal step passes through one side cell, so a trail is always 4-connected.
 *  · TRAIL: every cell the head enters outside its own land. CLOSING: when the head enters its own cell with an open trail — flood from
 *    the plaza's border over every cell that is not mine and not in my trail (blocked cells pass the flood; they are never owned); every
 *    free cell the flood did not reach, and the trail itself, become mine (even an opponent's). The trail resets.
 *  · ONE STEP: everyone moves first, then the checks (no advantage to the order): (1) self-trail entries; (2) the closings, all at
 *    once — cells claimed by two closers go to the smaller loop, on a tie to the lower id (the player is 0); (3) a head that entered
 *    another's trail disqualifies the trail's owner — unless that owner closed in this step (closing comes first); (4) two heads in one
 *    cell with open trails: the longer trail is disqualified, equal → both; one without a trail → nothing (only a trail disqualifies);
 *    (5) the disqualified lose their land and trail (an opponent returns after 4 s at the free place farthest from the player; the
 *    player's round ends); (6) an opponent left with 0 cells goes out and returns the same way; one standing on land taken from him
 *    goes on from there with an open trail.
 *  · OPPONENTS: a target every 0.3 s by the first rule that holds — escape / hunt (hunter only) / loop / home — and a BFS path
 *    (4-neighbours, the order up, right, down, left) around blocked cells and the own trail; no path → straight on.
 *  · PERCENT: my cells / all free cells of the plaza. The result is by the round's PEAK. The round ends only when caught, at 100%, or by
 *    "סיים ושמור" (finish()).
 */
import { levelOf, CH_HE } from './levels.js';

export const N = 96;
export const CEN = 48;
export const RAD = 48;
export const HZ = 60;
export const DT = 1 / HZ;
export const CFG = { speed: 8, hunterFast: 8.5, l1Speed: 7, turnDeg: 300, plotR: 4, ring: 34, respawn: 4, decide: 0.3, slowK: 0.6, slowT: 1, huntR: 14 };
// ── u142 review round 1 ── the hunters are weakened (docs/brainstorm/build-142/02-sevev-1-tshuvot-he.md): hunt range 14 → 10 cells,
// and a hunter decides every 0.45 s instead of 0.3 s. The old numbers stay above (huntR / decide) for the others and for history.
CFG.huntR142 = 10; CFG.decideHunter = 0.45;
/** L and W ranges and R (the escape radius) per character (§5.3) */
export const CHAR = { z: { LW: [4, 6], R: 10 }, h: { LW: [10, 16], R: 4 }, c: { LW: [5, 8], R: 7 } };
export const COLORS = ['tekhelet', 'argaman', 'shani', 'zahav', 'yarok', 'argaman2'];

// ── the seeded generator (mulberry32) ──
export function rng(seed) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  return f;
}
const rnd = (v) => Math.floor(v + 0.5);   // the nearest whole number, halves up (§5.3)

/** the start cells: the player at (48,82), then i = 1…n on the ring of radius 34 at θᵢ = 90° + 360°·i/(n+1) */
export function startPositions(n) {
  const out = [[48, 82]];
  for (let i = 1; i <= n; i++) {
    const th = ((90 + (360 * i) / (n + 1)) * Math.PI) / 180;
    out.push([rnd(CEN + CFG.ring * Math.cos(th)), rnd(CEN + CFG.ring * Math.sin(th))]);
  }
  return out;
}

/** the offsets of a disc of radius r around a cell (dx² + dy² ≤ r²) */
export function disc(r) {
  const o = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r) o.push([dx, dy]);
  return o;
}
const PLOT = disc(CFG.plotR);
const PILLAR = disc(2);

/** the static map of a level: plaza, blocked cells, stones */
export function buildMap(lv) {
  const inPlaza = new Uint8Array(N * N), blocked = new Uint8Array(N * N), stone = new Uint8Array(N * N), free = new Uint8Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x + 0.5 - CEN, dy = y + 0.5 - CEN;
    if (dx * dx + dy * dy < RAD * RAD) inPlaza[y * N + x] = 1;
  }
  for (const [px, py] of lv.pillars || []) for (const [dx, dy] of PILLAR) {
    const x = px + dx, y = py + dy;
    if (x >= 0 && y >= 0 && x < N && y < N) blocked[y * N + x] = 1;
  }
  if (lv.wall) for (let x = 0; x < N; x++) if (x < lv.wall.gap[0] || x > lv.wall.gap[1]) { blocked[48 * N + x] = 1; blocked[49 * N + x] = 1; }
  const stones = [];
  if (lv.stones) for (let k = 0; k < lv.stones.n; k++) {
    const a = ((lv.stones.from + k * lv.stones.step) * Math.PI) / 180;
    const x = rnd(CEN + lv.stones.r * Math.cos(a)), y = rnd(CEN + lv.stones.r * Math.sin(a));
    stone[y * N + x] = 1; stones.push([x, y]);
  }
  let freeTotal = 0;
  for (let i = 0; i < N * N; i++) if (inPlaza[i] && !blocked[i]) { free[i] = 1; freeTotal++; }
  // the flood's seeds: every cell outside the plaza, and the plaza's cells on the grid's frame
  const seeds = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const i = y * N + x;
    if (!inPlaza[i] || x === 0 || y === 0 || x === N - 1 || y === N - 1) seeds.push(i);
  }
  return { inPlaza, blocked, stone, free, freeTotal, stones, seeds: Int32Array.from(seeds) };
}

export function gradeOf(pct, goals) {
  if (pct >= goals.perfect) return 'perfect';
  if (pct >= goals.good) return 'good';
  if (pct >= goals.ok) return 'ok';
  return 'fail';
}

/** simultaneous closings (§5.3 ✚): a cell claimed by several goes to the smaller loop (the number of cells it captures), on a tie
 *  to the lower id. claims: [{ id, cells }] → Map(id → the cells it gets) */
export function resolveClaims(claims) {
  const order = claims.slice().sort((a, b) => a.cells.length - b.cells.length || a.id - b.id);
  const taken = new Set(), out = new Map();
  for (const q of order) { const mine = []; for (const c of q.cells) if (!taken.has(c)) { taken.add(c); mine.push(c); } out.set(q.id, mine); }
  return out;
}
const wrapA = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a <= -Math.PI) a += 2 * Math.PI; return a; };
const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]];   // the BFS order: up, right, down, left (§5.3 ◆)

/**
 * makeChevel({ level, seed?, auto? }) → the model. M.input(angle|null) steers the player; M.step() advances 1/60 s.
 * auto: a character ('z'|'h'|'c') makes the player a bot with the opponents' algorithm (tests, the robot's steering hint).
 */
export function makeChevel(o = {}) {
  const lv = levelOf(o.level || 1);
  const seed = o.seed != null ? o.seed >>> 0 : lv.seed;
  const map = buildMap(lv);
  const { inPlaza, blocked, stone, free, freeTotal, seeds } = map;
  const R = rng(seed);
  const PR = rng((seed ^ 0x5bd1e995) >>> 0);   // the player-bot's own generator, so a bot player never moves the opponents' draws
  const owner = new Int8Array(N * N).fill(-1), trail = new Int8Array(N * N).fill(-1);
  const vis = new Uint32Array(N * N), tmark = new Uint32Array(N * N);
  const prev = new Int32Array(N * N), queue = new Int32Array(N * N);
  let stamp = 0;
  const starts = startPositions(lv.opp.length);
  const kohanim = starts.map(([x, y], id) => {
    const ch = id === 0 ? (o.auto || o.hint || null) : lv.opp[id - 1];
    let speed = CFG.speed;
    if (id > 0 && lv.oppSpeed) speed = lv.oppSpeed;
    if (id > 0 && ch === 'c' && lv.id >= 10) speed = CFG.hunterFast;
    const LW = ch === 'z' && lv.zLW ? lv.zLW : ch ? CHAR[ch].LW : null;
    return {
      id, ch, name: id === 0 ? 'אני' : CH_HE[ch], color: COLORS[id], speed, LW, Rr: ch ? CHAR[ch].R : 0,
      alive: true, x: x + 0.5, y: y + 0.5, a: id === 0 ? -Math.PI / 2 : Math.atan2(CEN - y, CEN - x), cell: y * N + x,
      start: [x, y], trail: [], rope: [], slowT: 0, respawnT: 0, cells: 0, outs: 0,
      // the opponent's mind
      mode: 'home', target: -1, path: null, pi: 0, loop: null, pLW: null, want: null,
    };
  });
  const player = kohanim[0];
  const M = {
    N, lv, seed, map, owner, trail, kohanim, player, t: 0, steps: 0, events: [], over: null, peak: 0, pct: 0,
    inputs: [], goals: lv.goals, stamps: { ok: false, good: false, perfect: false }, inputA: null, ownVer: 0, closings: 0, taken: 0,
  };
  const ev = (e) => { M.events.push(e); return e; };
  const setOwner = (c, id) => {
    const p = owner[c];
    if (p === id) return;
    if (p >= 0) kohanim[p].cells--;
    owner[c] = id;
    if (id >= 0) kohanim[id].cells++;
  };
  const plotAt = (k, cx, cy) => {
    for (const [dx, dy] of PLOT) {
      const x = cx + dx, y = cy + dy;
      if (x < 0 || y < 0 || x >= N || y >= N) continue;
      const c = y * N + x;
      if (free[c] && trail[c] < 0) setOwner(c, k.id);
    }
  };
  for (const k of kohanim) plotAt(k, k.start[0], k.start[1]);

  const cx = (c) => c % N, cy = (c) => (c / N) | 0;
  const d2 = (a, b) => { const dx = cx(a) - cx(b), dy = cy(a) - cy(b); return dx * dx + dy * dy; };

  /** the nearest cell (straight distance) with pred(c), ties y then x; −1 if none */
  const nearest = (from, pred) => {
    let best = -1, bd = Infinity;
    const fx = from % N, fy = (from / N) | 0;
    for (let y = 0; y < N; y++) {
      const ddy = (y - fy) * (y - fy);
      if (ddy >= bd) { if (y > fy) break; continue; }
      for (let x = 0, c = y * N; x < N; x++, c++) { const d = ddy + (x - fx) * (x - fx); if (d < bd && pred(c)) { bd = d; best = c; } }
    }
    return best;   // scanning in index order: the first of equal distance has the smaller y, then the smaller x
  };
  const nearestFree = (c0) => (free[c0] ? c0 : nearest(c0, (c) => free[c] === 1));
  const cellOf = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? -1 : y * N + x);

  // ── BFS (4-neighbours, the fixed order), around blocked cells and the own trail ──
  // (decision: the path also keeps one cell away from the own trail where it can — the cells around the trail outside the own land,
  //  except around its last two cells, behind the head — since a turn at 300°/s needs ~3 cells; without such a path, the plain one)
  const near = new Uint32Array(N * N);
  function bfs(k, from, to) {
    if (from === to) return [];
    let ns = 0;
    if (k.trail.length > 2) {
      stamp++; ns = stamp;
      for (let i = 0; i < k.trail.length - 2; i++) {
        const c = k.trail[i], x = c % N, y = (c / N) | 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const n = cellOf(x + dx, y + dy); if (n >= 0 && owner[n] !== k.id) near[n] = ns; }
      }
      const p = bfs1(k, from, to, ns);
      if (p) return p;
    }
    return bfs1(k, from, to, 0);
  }
  function bfs1(k, from, to, ns) {
    // (decision) toward an own cell with an open trail, the path ends at the first own cell: entering the land closes the loop there
    const home = k.trail.length > 0 && owner[to] === k.id;
    stamp++;
    let h = 0, t = 0;
    queue[t++] = from; vis[from] = stamp; prev[from] = -1;
    while (h < t) {
      const c = queue[h++], x = c % N, y = (c / N) | 0;
      for (let d = 0; d < 4; d++) {
        const nx = x + DIRS[d][0], ny = y + DIRS[d][1];
        if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
        const n = ny * N + nx;
        if (vis[n] === stamp || !free[n] || trail[n] === k.id || (ns && near[n] === ns && n !== to)) continue;
        vis[n] = stamp; prev[n] = c;
        if (n === to || (home && owner[n] === k.id)) {
          const p = [];
          for (let q = n; q !== from; q = prev[q]) p.push(q);
          return p.reverse();
        }
        queue[t++] = n;
      }
    }
    return null;
  }

  // ── the closing flood ──
  function capture(k, trailCells) {
    stamp++;
    const ts = stamp;
    for (const c of trailCells) tmark[c] = ts;
    stamp++;
    const vs = stamp;
    let h = 0, t = 0;
    for (let i = 0; i < seeds.length; i++) { const c = seeds[i]; if (owner[c] !== k.id && tmark[c] !== ts) { vis[c] = vs; queue[t++] = c; } }
    while (h < t) {
      const c = queue[h++], x = c % N, y = (c / N) | 0;
      if (y > 0) { const n = c - N; if (vis[n] !== vs && owner[n] !== k.id && tmark[n] !== ts) { vis[n] = vs; queue[t++] = n; } }
      if (x < N - 1) { const n = c + 1; if (vis[n] !== vs && owner[n] !== k.id && tmark[n] !== ts) { vis[n] = vs; queue[t++] = n; } }
      if (y < N - 1) { const n = c + N; if (vis[n] !== vs && owner[n] !== k.id && tmark[n] !== ts) { vis[n] = vs; queue[t++] = n; } }
      if (x > 0) { const n = c - 1; if (vis[n] !== vs && owner[n] !== k.id && tmark[n] !== ts) { vis[n] = vs; queue[t++] = n; } }
    }
    const got = [];
    for (let c = 0; c < N * N; c++) if (free[c] && vis[c] !== vs && owner[c] !== k.id) got.push(c);
    return got;
  }
  M.capture = capture;

  // ── the opponents' mind (§5.3, by priority) ──
  const drawLW = (k) => { const rr = k.id === 0 ? PR : R; k.pLW = [rr.int(k.LW[0], k.LW[1]), rr.int(k.LW[0], k.LW[1])]; };
  // row prefix sums (typed): ps[y*(N+1)+x+1] = count of pred over row y, columns 0..x — a disc's count is a sum of row segments
  const ps = new Int32Array(N * (N + 1));
  const buildPS = (pred) => {
    for (let y = 0; y < N; y++) { let acc = 0; const o = y * (N + 1); ps[o] = 0; for (let x = 0; x < N; x++) { acc += pred(y * N + x) ? 1 : 0; ps[o + x + 1] = acc; } }
  };
  const HALF = [];   // HALF[r][dy+r] = the half width of the disc of radius r at row dy
  const halfOf = (r) => HALF[r] || (HALF[r] = Array.from({ length: 2 * r + 1 }, (_, i) => Math.floor(Math.sqrt(r * r - (i - r) * (i - r)))));
  const discSum = (x, y, r) => {
    const hw = halfOf(r);
    let s = 0;
    for (let dy = -r; dy <= r; dy++) {
      const yy = y + dy;
      if (yy < 0 || yy >= N) continue;
      const w = hw[dy + r], x0 = Math.max(0, x - w), x1 = Math.min(N - 1, x + w);
      if (x1 >= x0) s += ps[yy * (N + 1) + x1 + 1] - ps[yy * (N + 1) + x0];
    }
    return s;
  };
  function homeTarget(k) {
    if (!k.pLW) drawLW(k);
    const L = k.pLW[0];
    buildPS((n) => free[n] === 1 && owner[n] !== k.id);
    let best = -1, bs = -1, bc = Infinity, bd = Infinity;
    const id = k.id;
    for (let c = 0; c < N * N; c++) {
      if (owner[c] !== id) continue;
      const x = c % N, y = (c / N) | 0;
      if (y > 0 && x > 0 && y < N - 1 && x < N - 1 && owner[c - N] === id && owner[c + N] === id && owner[c - 1] === id && owner[c + 1] === id) continue;
      const s = discSum(x, y, L);
      const ex = x + 0.5 - CEN, ey = y + 0.5 - CEN, ce = ex * ex + ey * ey, dd = d2(k.cell, c);
      if (s > bs || (s === bs && (ce < bc || (ce === bc && dd < bd)))) { best = c; bs = s; bc = ce; bd = dd; }
    }
    return best;
  }
  function startLoop(k) {
    if (!k.pLW) drawLW(k);
    const [L, W] = k.pLW;
    k.pLW = null;
    // the way out of the plot: of the four directions (in the fixed order up, right, down, left), the one whose ray of L cells has
    // the most cells that are not mine (free, not my land) — so the loop's first leg leaves the land at once
    const hx = cx(k.cell), hy = cy(k.cell);
    let d = DIRS[0], bestN = -1;
    for (const q of DIRS) {
      let m = 0;
      for (let i = 1; i <= L; i++) { const c = cellOf(hx + q[0] * i, hy + q[1] * i); if (c < 0 || !free[c]) break; if (owner[c] !== k.id) m++; }
      if (m > bestN) { bestN = m; d = q; }
    }
    const right = [-d[1], d[0]], left = [d[1], -d[0]];
    const count = (s) => {
      let m = 0;
      for (let i = 1; i <= L; i++) for (let j = 1; j <= W; j++) {
        const c = cellOf(hx + d[0] * i + s[0] * j, hy + d[1] * i + s[1] * j);
        if (c >= 0 && free[c] && owner[c] !== k.id) m++;
      }
      return m;
    };
    const s = count(right) >= count(left) ? right : left;
    const clampC = (x, y) => nearestFree(cellOf(Math.max(0, Math.min(N - 1, x)), Math.max(0, Math.min(N - 1, y))));
    const w1x = hx + d[0] * L, w1y = hy + d[1] * L, w2x = w1x + s[0] * W, w2y = w1y + s[1] * W;
    const wp1 = clampC(w1x, w1y), wp2 = clampC(w2x, w2y);
    const wp3 = nearest(wp2, (c) => owner[c] === k.id);
    k.loop = { wps: [wp1, wp2, wp3], i: 0, L, W, d, s };
    k.mode = 'loop';
  }
  function decide(k) {
    const R0 = k.Rr;
    if (k.trail.length) {
      // 1. escape
      let danger = false;
      for (const j of kohanim) {
        if (j === k || !j.alive) continue;
        for (const c of k.trail) if (d2(j.cell, c) <= R0 * R0) { danger = true; break; }
        if (danger) break;
      }
      if (danger) {
        const kid = k.id, t = nearest(k.cell, (c) => owner[c] === kid);
        if (t >= 0) { k.mode = 'escape'; k.loop = null; return setTarget(k, t); }
      }
    }
    if (k.ch === 'c') {
      // 2. hunt: the nearest open trail cell within 10 (was 14) that I reach before its owner reaches his land
      let best = -1, bd = Infinity;
      for (const j of kohanim) {
        if (j === k || !j.alive || !j.trail.length) continue;
        let jd = Infinity;
        if (j.cells > 0) { const h = nearest(j.cell, (c) => owner[c] === j.id); if (h >= 0) jd = d2(j.cell, h); }
        for (const c of j.trail) {
          const dd = d2(k.cell, c);
          if (dd <= CFG.huntR142 * CFG.huntR142 && dd < jd && (dd < bd || (dd === bd && c < best))) { bd = dd; best = c; }
        }
      }
      if (best >= 0) { k.mode = 'hunt'; return setTarget(k, best); }
    }
    if (k.mode === 'hunt' || k.mode === 'escape') k.mode = k.loop ? 'loop' : 'home';
    // 3. the loop
    if (k.loop && k.loop.i < 3) { k.mode = 'loop'; return setTarget(k, k.loop.wps[k.loop.i]); }
    // 4. home
    k.loop = null; k.mode = 'home';
    const t = homeTarget(k);
    if (t >= 0) {
      if (t === k.cell && owner[k.cell] === k.id) { startLoop(k); return setTarget(k, k.loop.wps[0]); }
      return setTarget(k, t);
    }
    k.path = null;
  }
  function setTarget(k, t) {
    k.target = t;
    k.path = t >= 0 ? bfs(k, k.cell, t) : null;
    k.pi = 0;
  }
  /** per step: the waypoint and home arrivals, and the heading toward the next cell of the path */
  function steer(k) {
    if (k.mode === 'home' && k.target >= 0 && k.cell === k.target && owner[k.cell] === k.id) { startLoop(k); setTarget(k, k.loop.wps[0]); }
    if (k.mode === 'loop' && k.loop) {
      // a waypoint counts as reached within one cell (the turning circle is ~1.5 cells wide)
      while (k.loop && k.loop.i < 3 && (k.cell === k.loop.wps[k.loop.i] || (k.loop.i < 2 && Math.max(Math.abs(cx(k.cell) - cx(k.loop.wps[k.loop.i])), Math.abs(cy(k.cell) - cy(k.loop.wps[k.loop.i]))) <= 1))) {
        k.loop.i++;
        if (k.loop.i >= 3) { k.loop = null; k.mode = 'home'; k.path = null; } else setTarget(k, k.loop.wps[k.loop.i]);
      }
    }
    if (!k.path || !k.path.length) return null;
    for (let j = k.pi; j < Math.min(k.path.length, k.pi + 4); j++) if (k.path[j] === k.cell) { k.pi = j + 1; break; }
    if (k.pi >= k.path.length) return null;
    const n = k.path[Math.min(k.path.length - 1, k.pi + 1)];   // a look-ahead of one cell: the turn starts before the corner
    return Math.atan2(cy(n) + 0.5 - k.y, cx(n) + 0.5 - k.x);
  }

  // ── movement ──
  function move(k) {
    const v = k.speed * (k.slowT > 0 ? CFG.slowK : 1) * DT;
    if (k.slowT > 0) k.slowT = Math.max(0, k.slowT - DT);
    const dx = Math.cos(k.a) * v, dy = Math.sin(k.a) * v;
    const c0 = k.cell, x0 = c0 % N, y0 = (c0 / N) | 0;
    const tryTo = (nx, ny) => {
      const ix = Math.floor(nx), iy = Math.floor(ny), c = cellOf(ix, iy);
      if (c < 0 || !free[c]) return null;
      if (c === c0) return [];
      if (ix !== x0 && iy !== y0) {
        // a diagonal step passes through the side cell it crosses first (so a trail stays 4-connected)
        const tx = ix > x0 ? (x0 + 1 - k.x) / Math.max(1e-9, nx - k.x) : (k.x - x0) / Math.max(1e-9, k.x - nx);
        const ty = iy > y0 ? (y0 + 1 - k.y) / Math.max(1e-9, ny - k.y) : (k.y - y0) / Math.max(1e-9, k.y - ny);
        const a = cellOf(ix, y0), b = cellOf(x0, iy);
        const first = tx <= ty ? a : b, second = tx <= ty ? b : a;
        if (first >= 0 && free[first]) return [first, c];
        if (second >= 0 && free[second]) return [second, c];
        return null;
      }
      return [c];
    };
    let e = tryTo(k.x + dx, k.y + dy), nx = k.x + dx, ny = k.y + dy;
    if (!e) {
      // slide along the edge: keep the free axis component (the larger first)
      const opts = Math.abs(dx) >= Math.abs(dy) ? [[dx, 0], [0, dy]] : [[0, dy], [dx, 0]];
      e = null;
      for (const [ax, ay] of opts) {
        if (Math.abs(ax) + Math.abs(ay) < 1e-6) continue;
        const r = tryTo(k.x + ax, k.y + ay);
        if (r) { e = r; nx = k.x + ax; ny = k.y + ay; break; }
      }
      if (!e) return [];
    }
    k.x = nx; k.y = ny;
    if (e.length) k.cell = e[e.length - 1];
    return e;
  }

  // ── disqualification and return ──
  function clearTrail(k) {
    for (const c of k.trail) if (trail[c] === k.id) trail[c] = -1;
    k.trail = []; k.rope = [];
  }
  function out(k, why, by) {
    if (!k.alive) return;
    const lost = k.cells;
    ev({ k: 'out', id: k.id, why, by, x: k.x, y: k.y, trail: k.rope.slice() });
    clearTrail(k);
    k.alive = false; k.loop = null; k.path = null; k.mode = 'home'; k.pLW = null; k.outs++;
    if (k.id === 0) {
      M.over = 'caught'; M.overWhy = why; M.overBy = by;
      return;
    }
    if (lost) { for (let c = 0; c < N * N; c++) if (owner[c] === k.id) setOwner(c, -1); M.ownVer++; }
    k.respawnT = CFG.respawn;
  }
  /** the free place farthest from the player: a whole start plot of free, unowned, trail-less cells; ties y then x */
  function respawnAt() {
    const p = player.cell, R4 = CFG.plotR, full = PLOT.length;
    let best = -1, bd = -1;
    for (let pass = 0; pass < 2 && best < 0; pass++) {
      buildPS((n) => free[n] === 1 && trail[n] < 0 && (pass === 1 || owner[n] < 0));
      for (let c = 0; c < N * N; c++) {
        if (!free[c]) continue;
        if (discSum(c % N, (c / N) | 0, R4) !== full) continue;
        const d = d2(p, c);
        if (d > bd) { bd = d; best = c; }
      }
    }
    return best;
  }
  function respawn(k) {
    const c = respawnAt();
    if (c < 0) { k.respawnT = 1; return; }
    k.alive = true; k.cell = c; k.x = cx(c) + 0.5; k.y = cy(c) + 0.5; k.a = Math.atan2(CEN - cy(c), CEN - cx(c));
    k.slowT = 0; k.mode = 'home'; k.loop = null; k.path = null; k.pLW = null;
    for (const [dx, dy] of PLOT) { const n = cellOf(cx(c) + dx, cy(c) + dy); if (n >= 0 && free[n] && trail[n] < 0) setOwner(n, k.id); }
    M.ownVer++;
    ev({ k: 'back', id: k.id, cell: c });
    decide(k);
  }

  // ── one step ──
  M.input = (a) => { M.inputA = a == null || Number.isNaN(a) ? null : a; };
  M.decideAll = () => { for (const k of kohanim) if (k.alive && k.ch) decide(k); };
  M.step = () => {
    if (M.over) return;
    M.t += DT; M.steps++;
    for (const k of kohanim) if (!k.alive && k.id > 0) { k.respawnT -= DT; if (k.respawnT <= 1e-9) respawn(k); }
    // steering
    const turn = (CFG.turnDeg * Math.PI) / 180 * DT;
    for (const k of kohanim) {
      if (!k.alive) continue;
      let want = null;
      if (o.manual && k.id > 0) want = M.inputs[k.id] ?? null;
      else if (k.ch) {
        if ((M.steps + k.id * 3) % Math.round((k.ch === 'c' ? CFG.decideHunter : CFG.decide) * HZ) === 0) decide(k);
        want = steer(k);
        if (k.id === 0 && o.hint && !o.auto) { k.hint = want; want = M.inputA; }
      } else want = M.inputA;
      k.want = want;
      if (want != null) { const d = wrapA(want - k.a); k.a = wrapA(k.a + Math.max(-turn, Math.min(turn, d))); }
    }
    // 1. everyone moves
    const E = kohanim.map((k) => (k.alive ? move(k) : []));
    // 2. the entries
    const self = new Set(), hits = [], closers = [];
    for (const k of kohanim) {
      k.newT = []; k.post = []; k.closeAt = -1; k.closedNow = false;
      if (!k.alive) continue;
      for (const c of E[k.id]) {
        if (k.closeAt >= 0) { if (owner[c] !== k.id) k.post.push(c); continue; }
        if (owner[c] === k.id) {
          if (k.trail.length + k.newT.length > 0) { k.closeAt = c; closers.push(k); }
          continue;
        }
        if (trail[c] === k.id || k.newT.includes(c)) {
          // (decision) the rope's end: brushing back across a border into one of the last 3 cells of the own trail is not a crossing
          // (a turn at 300°/s cannot bring the head back to its own rope sooner); every other own trail cell disqualifies
          const all = k.trail.concat(k.newT);
          if (all.lastIndexOf(c) < all.length - 3) self.add(k.id);
          continue;
        }
        if (trail[c] >= 0) hits.push({ by: k.id, owner: trail[c], c });
        k.newT.push(c);
        if (stone[c]) { k.slowT = CFG.slowT; ev({ k: 'stone', id: k.id, c }); }
      }
      if (!k.trail.length && k.newT.length) k.rope.push([k.x - Math.cos(k.a) * 0.6, k.y - Math.sin(k.a) * 0.6]);
      if (k.newT.length) k.rope.push([k.x, k.y]);
    }
    // 3. the closings, all at once (from the ownership before any of them)
    const cl = closers.filter((k) => !self.has(k.id)).map((k) => ({ k, got: capture(k, k.trail.concat(k.newT)) }));
    if (cl.length) {
      const share = resolveClaims(cl.map((q) => ({ id: q.k.id, cells: q.got })));
      cl.sort((a, b) => a.got.length - b.got.length || a.k.id - b.k.id);
      for (const q of cl) {
        const before = q.k.cells, mine = share.get(q.k.id);
        let took = 0;
        for (const c of mine) { if (owner[c] >= 0) took++; setOwner(c, q.k.id); }
        q.k.closedNow = true;
        const rope = q.k.rope.slice();
        rope.push([q.k.x, q.k.y]);
        clearTrail(q.k); q.k.newT = [];
        for (const c of q.k.post) { if (trail[c] < 0) { q.k.trail.push(c); trail[c] = q.k.id; } }
        if (q.k.loop && q.k.loop.i >= 2) { q.k.loop = null; q.k.mode = 'home'; q.k.path = null; }
        if (q.k.mode === 'escape') { q.k.mode = 'home'; q.k.path = null; }
        M.closings += q.k.id === 0 ? 1 : 0;
        if (q.k.id === 0) M.taken += took;
        ev({ k: 'close', id: q.k.id, at: q.k.closeAt, cells: mine, gain: q.k.cells - before, took, rope });
      }
      M.ownVer++;
    }
    // 4. a head in another's trail disqualifies its owner (unless he closed now); 5. heads meeting
    const dq = new Map();
    for (const id of self) dq.set(id, { why: 'self', by: id });
    for (const h of hits) {
      const j = kohanim[h.owner];
      if (!j.alive || j.closedNow || trail[h.c] !== j.id || j.cell === h.c) continue;
      if (!dq.has(j.id)) dq.set(j.id, { why: 'cut', by: h.by });
    }
    const len = (k) => k.trail.length + k.newT.length;
    for (let a = 0; a < kohanim.length; a++) for (let b = a + 1; b < kohanim.length; b++) {
      const A = kohanim[a], B = kohanim[b];
      if (!A.alive || !B.alive || A.cell !== B.cell) continue;
      const la = len(A), lb = len(B);
      if (!la || !lb) continue;
      if (la >= lb && !dq.has(A.id)) dq.set(A.id, { why: 'meet', by: B.id });
      if (lb >= la && !dq.has(B.id)) dq.set(B.id, { why: 'meet', by: A.id });
    }
    for (const [id, r] of [...dq.entries()].sort((p, q) => p[0] - q[0])) out(kohanim[id], r.why, r.by);
    // the survivors' new trail cells
    for (const k of kohanim) {
      if (!k.alive || !k.newT.length) continue;
      for (const c of k.newT) { trail[c] = k.id; k.trail.push(c); }
    }
    // 6. an opponent with no land goes out; one standing on land that was taken goes on with an open trail
    for (const k of kohanim) {
      if (!k.alive) continue;
      if (k.cells === 0) {
        if (k.id === 0) { out(k, 'land', -1); continue; }
        out(k, 'land', -1); continue;
      }
      if (owner[k.cell] !== k.id && !k.trail.length) {
        if (trail[k.cell] < 0) { trail[k.cell] = k.id; k.trail.push(k.cell); k.rope = [[k.x, k.y]]; }
      }
    }
    // the percent, its peak, the stamps
    M.pct = (100 * player.cells) / freeTotal;
    if (M.pct > M.peak) M.peak = M.pct;
    for (const g of ['ok', 'good', 'perfect']) if (!M.stamps[g] && M.peak >= M.goals[g]) { M.stamps[g] = true; ev({ k: 'stamp', grade: g }); }
    if (!M.over && player.cells >= freeTotal) { M.over = 'full'; ev({ k: 'full' }); }
  };
  M.finish = () => { if (!M.over) M.over = 'saved'; };
  M.grade = () => gradeOf(M.peak, M.goals);
  M.drain = () => { const e = M.events; M.events = []; return e; };
  /** the bot player's wanted heading now (the robot steers the mouse by it) */
  M.botAngle = () => (o.hint && !o.auto ? (player.hint == null ? null : player.hint) : player.want == null ? player.a : player.want);
  M.hash = () => {
    let h = 0x811c9dc5;
    const mix = (v) => { h ^= v & 0xff; h = Math.imul(h, 0x01000193); h ^= (v >>> 8) & 0xff; h = Math.imul(h, 0x01000193); };
    for (let i = 0; i < N * N; i++) { mix(owner[i] + 1); mix(trail[i] + 1); }
    for (const k of kohanim) { mix(Math.round(k.x * 1000)); mix(Math.round(k.y * 1000)); mix(k.alive ? 1 : 0); mix(k.cells); }
    return (h >>> 0).toString(16);
  };
  /** test hooks (the unit tests build exact situations with them; the game never calls them) */
  M.test = {
    place(id, x, y, a) { const k = kohanim[id]; k.x = x; k.y = y; if (a != null) k.a = a; k.cell = Math.floor(y) * N + Math.floor(x); },
    setTrail(id, cells) { const k = kohanim[id]; for (const c of cells) { trail[c] = id; k.trail.push(c); k.rope.push([cx(c) + 0.5, cy(c) + 0.5]); } },
    setOwner(c, id) { setOwner(c, id); M.ownVer++; },
    clearLand(id) { for (let c = 0; c < N * N; c++) if (owner[c] === id) setOwner(c, -1); M.ownVer++; },
    decide(id) { decide(kohanim[id]); return kohanim[id]; },
    bfs(id, from, to) { return bfs(kohanim[id], from, to); },
    respawnAt,
  };
  M.decideAll();
  // (a bot player — auto: it steers; hint: it only suggests a heading, M.botAngle(), and the input steers — decides with the rest)
  return M;
}
