/* ── build 165 ── h165/m165-miluy.js — minigame ד "ממלאים את העמק", the rules exactly as docs/specs/shlav-01-he.md v7 §6.
 * A side section of 44 × 20 cells (a cell = half an amah = a clod of 12 dp). x = 0 is the wall's foot side, x = 43 the Mount's rock;
 * y = 0 the bottom. ONE FIXED TIME STEP (1/30 s) and a seeded generator: the same taps give the same valley on every device.
 *  · MATERIALS: earth (falls and heaps at 45°: loose, packed, wet), rubble (angular, heaps the same, water passes it), water (drops).
 *  · LEVEL A, layers: three pour points; a tap calls the ox wagon; the right hand tilts it (the tilt = the rate). The left hand rakes the
 *    top clods. The stretched line: 3 layers, the line rises 3 cells a layer. Before the roller: every column within one clod of the
 *    line = 10; the roller's first pass over the whole width closes the layer = 20 more. A bump (a column 2 over both neighbours) makes
 *    the roller jump (no 20). A column more than 2 over the line when rolled keeps a light pocket buried (soft, the oxen find it).
 *  · LEVEL B, two materials: a rubble strip at least 2 clods wide by the wall, layer by layer. Earth on the wall's face = a wet stain and
 *    a pressure point for the wall minigame (over 4 cells = medium). A dry wall at the end = 40.
 *  · LEVEL C, water: on the packed surface the right hand digs (the clod flies to the berm flag the left hand set); a tap packs the berm.
 *    A buried rock to go round. The cloud: 8 s of rain (150 drops from the runoff at the inlet), 3 s to settle, then every drop counted
 *    once: (a) in the pit · (b) at the wall's foot (x ≤ 1) · (c) in a puddle (6 drops or more touching, elsewhere) · (d) soaked.
 *    Success = pit ≥ 128, foot ≤ 15, no puddle = "העמק יציב", 40. Foot > 15 = a crack (medium), each puddle a soft pocket. Rain again
 *    after a fix: free; the last rain counts when the child ends the minigame.
 *  · THE OXEN'S TEST (every visit's end): they cross the surface; a soft pocket sinks under them. No sinking = 40. */
import { cfgOf } from './cfg165.js';
const TNU = (() => { try { return new URLSearchParams(location.search).get('tnufa') !== '0'; } catch (e) { return true; } })();

export const W = 44, H = 20, DT = 1 / 30;
export const CELL = { air: 0, rock: 1, loose: 2, packed: 3, wet: 4, rubble: 5 };
export const ML = { pts: { level: 10, pass: 20, dry: 40, stable: 40, oxen: 40, berm: 20 }, layerUp: 3, load: 40, rate: 24,
  rain: { drops: 150, secs: 8, settle: 3, pit: 128, foot: 15, puddle: 6, soak: 0.03 }, pour: [7, 22, 37] };

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export function makeMl({ lv = 1, region = 'sw', cfg = 0 } = {}) {
  const C = cfgOf('miluy', lv, cfg);
  const g = new Uint8Array(W * H), at = (x, y) => (x < 0 || x >= W || y < 0 ? CELL.rock : y >= H ? CELL.air : g[y * W + x]);
  const set = (x, y, v) => { if (x >= 0 && x < W && y >= 0 && y < H) g[y * W + x] = v; };
  const R = rng(1000 * lv + 10 * cfg + 7);
  const M = { lv, region, C, g, W, H, events: [], pts: 0, max: 0, dmg: { light: 0, medium: 0, severe: 0 }, tick: 0,
    layer: 0, layers: 3, wagonsLeft: TNU ? 8 : Infinity, line: 0, passes: 0, leveled: false, wagon: null, tiltT: 0, acc: 0, done: false, flag: null, bermPacked: false,
    drops: [], rain: null, lastRain: null, pockets: [], touch: 0, stable: false, oxen: null, finished: false };
  const ev = (e) => { M.events.push(e); return e; };
  const gain = (n) => { M.pts += n; return n; };
  const hurt = (level, why) => { M.dmg[level]++; ev({ k: 'damage', level, why }); };
  M.at = at;
  const solid = (c) => c !== CELL.air;
  const movable = (c) => c === CELL.loose || c === CELL.rubble;
  /** the highest solid cell of a column (−1 = none) */
  const top = (x) => { for (let y = H - 1; y >= 0; y--) if (solid(at(x, y))) return y; return -1; };
  M.top = top;
  // ── the bed ──
  if (lv < 3) {
    for (let x = 0; x < W; x++) { const h = C.bed[Math.min(C.bed.length - 1, Math.floor((x * C.bed.length) / W))]; for (let y = 0; y < h; y++) set(x, y, CELL.rock); }
    M.line = C.line0; M.max = M.layers * (ML.pts.level + ML.pts.pass) + ML.pts.oxen + (lv === 2 ? ML.pts.dry : 0);
  } else {
    // the packed surface (a height per group: it falls toward the wall unless the configuration says otherwise), the buried rock,
    // the pit under a cap of packed earth (the child digs it open), lined with stone; it drains one drop every 2 steps
    M.surfAt = (x) => C.surf[Math.min(C.surf.length - 1, Math.floor((x * C.surf.length) / W))];
    for (let x = 0; x < W; x++) for (let y = 0; y < M.surfAt(x); y++) set(x, y, y < 3 ? CELL.rock : CELL.packed);
    const [x0, x1, y0, y1] = C.rock; for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) set(x, y, CELL.rock);
    const m = M.surfAt(C.pit); M.pitY = [m - 4, m - 2];
    for (let x = C.pit - 2; x <= C.pit + 2; x++) for (let y = m - 5; y < m - 1; y++) set(x, y, CELL.rock);
    for (let x = C.pit - 1; x <= C.pit + 1; x++) for (let y = m - 4; y <= m - 2; y++) set(x, y, CELL.air);
    M.line = m; M.layers = 0; M.max = ML.pts.stable + ML.pts.oxen + ML.pts.berm;
  }
  const inPit = (x, y) => lv === 3 && x >= C.pit - 1 && x <= C.pit + 1 && y >= M.pitY[0] && y <= M.pitY[1];
  // ── the sand: fixed step, bottom up, the side alternates by the step's parity ──
  function settleStep() {
    const d0 = M.tick & 1 ? 1 : -1; let moved = 0;
    for (let y = 1; y < H; y++) for (let i = 0; i < W; i++) {
      const x = d0 > 0 ? i : W - 1 - i, c = at(x, y); if (!movable(c)) continue;
      if (at(x, y - 1) === CELL.air) { set(x, y - 1, c); set(x, y, CELL.air); moved++; continue; }
      for (const d of [d0, -d0]) if (at(x + d, y - 1) === CELL.air && at(x + d, y) === CELL.air) { set(x + d, y - 1, c); set(x, y, CELL.air); moved++; break; }
    }
    return moved;
  }
  /** level B: earth that touches the wall's face (column 0) stains it at once: a wet cell, the face darkens (a pressure point) */
  function stain() {
    if (lv !== 2) return; let n = 0;
    for (let y = 0; y < H; y++) { const c = at(0, y); if (c === CELL.loose || c === CELL.packed) { set(0, y, CELL.wet); n++; } }
    if (n) { M.touch += n; ev({ k: 'wallStain', cells: M.touch, y: M.top(0) }); }
  }
  M.settle = (n = 60) => { for (let i = 0; i < n; i++) { M.tick++; if (!settleStep()) break; } };
  // ── level A/B: the wagon and the rake ──
  /** a tap on a pour point calls the ox wagon (level B: with the material chosen) */
  M.call = (pt, kind = 'earth') => {
    if (lv === 3 || M.done) return false; const x = ML.pour[pt]; if (x == null) return false;
    const k = lv === 2 && kind === 'rubble' ? 'rubble' : 'earth';
    // a wagon with load left drives over (it keeps its load); a new one comes full
    if (M.wagon && M.wagon.load > 0 && M.wagon.kind === k) { M.wagon.pt = pt; M.wagon.x = x; }
    else {
      // ── tnufa ── (ירון 23.12: "עגלות נופלות מהשמיים בלי הגבלה") the wagons are a train waiting on the quarry road: a counted number
      //  (8 a layer, the fill a layer needs and some spare), each drives in from the road (2 s) before it can tip. ?tnufa=0 = as 165.
      if (TNU) { if (M.wagonsLeft <= 0) { ev({ k: 'noWagon' }); return false; } M.wagonsLeft--; }
      M.wagon = { pt, x, kind: k, load: ML.load, arrive: TNU && M.arriveOn ? 2 : 0 };   // (the act sets M.arriveOn: the wagon is seen driving in)
    }
    M.tiltT = 0; ev({ k: 'wagon', pt, kind: k, load: M.wagon.load }); return true;
  };
  /** the right hand: the wagon's tilt 0..1 (drag up = more) */
  M.tilt = (t) => { M.tiltT = Math.max(0, Math.min(1, t)); };
  /** the left hand: the rake pulls the top clod of column x one column by dir */
  M.rake = (x, dir) => {
    x = Math.round(x); const y = top(x); if (y < 0 || !movable(at(x, y))) return false;
    const nx = x + Math.sign(dir); if (nx < 0 || nx >= W) return false;
    const ny = top(nx) + 1; if (ny >= H || ny > y + 1) return false;
    set(nx, ny, at(x, y)); set(x, y, CELL.air); M.settle(4); ev({ k: 'rake', x, to: nx }); return true;
  };
  /** the left hand's drag: the rake carries up to 3 top clods from column x0 toward x1 along the surface (it climbs one clod a column at
   * most) and leaves them where it stops; the sand rule does the rest */
  M.drag = (x0, x1) => {
    x0 = Math.round(x0); x1 = Math.max(0, Math.min(W - 1, Math.round(x1))); const d = Math.sign(x1 - x0); if (!d) return 0;
    const load = []; for (let k = 0; k < 3; k++) { const y = top(x0); if (y < 0 || !movable(at(x0, y))) break; load.push(at(x0, y)); set(x0, y, CELL.air); }
    if (!load.length) return 0;
    let x = x0, h = top(x0) + 1 + load.length;
    while (x !== x1) { const nh = top(x + d) + 1; if (nh > h) break; x += d; h = Math.max(nh + 1, h - 0.5); }
    for (const c of load) { const y = top(x) + 1; if (y < H) set(x, y, c); }
    M.settle(8); stain(); ev({ k: 'rake', x: x0, to: x, n: load.length }); return load.length;
  };
  /** the roller across [x0, x1] (one drag). Packs the loose earth; a pass over the whole width with the layer full closes it. */
  M.roll = (x0, x1) => {
    if (lv === 3 || M.done) return null;
    const a = Math.max(0, Math.min(x0, x1) | 0), b = Math.min(W - 1, Math.max(x0, x1) | 0), full = a <= 2 && b >= W - 3;
    const before = Array.from({ length: W }, (_, x) => top(x));
    const level = before.every((t) => Math.abs(t + 1 - M.line) <= 1);
    let bump = false;
    for (let x = Math.max(1, a); x <= Math.min(W - 2, b); x++) if (before[x] - before[x - 1] >= 2 && before[x] - before[x + 1] >= 2) { bump = true; ev({ k: 'bump', x }); }
    for (let x = a; x <= b; x++) {
      const t = before[x]; let loose = 0;
      for (let y = t; y >= 0; y--) {
        const c = at(x, y); if (c === CELL.packed || c === CELL.rock) break;
        if (c === CELL.loose || c === CELL.wet) {
          if (t + 1 > M.line + 2 && y < M.line - 1) { M.pockets.push([x, y]); continue; }   // too thick: a light pocket stays buried
          set(x, y, CELL.packed); loose++;
        }
      }
      if (loose) M.sunk = (M.sunk || 0) + 1;   // the layer sinks and darkens (the view; no clod is lost)
    }
    M.passes++;
    ev({ k: 'roll', a, b, full, bump });
    const after = Array.from({ length: W }, (_, x) => top(x));
    const closed = full && after.every((t) => t + 1 >= M.line - 1);
    if (closed) closeLayer(level && M.passes === 1 && !bump, level);
    return { full, bump, closed };
  };
  function closeLayer(onePass, level) {
    if (level) ev({ k: 'score', why: 'level', pts: gain(ML.pts.level), grade: 'good', layer: M.layer });
    if (onePass) ev({ k: 'score', why: 'pass', pts: gain(ML.pts.pass), grade: 'gold', layer: M.layer });
    if (lv === 2) {
      // the rubble strip by the wall, and the earth on the wall's face
      stain();
      const strip = (() => { for (let y = 0; y < M.line - 1; y++) for (const x of [0, 1]) { const c = at(x, y); if (c !== CELL.rubble && c !== CELL.rock) return false; } return true; })();
      ev({ k: 'strip', ok: strip, layer: M.layer });
    }
    ev({ k: 'layerDone', layer: M.layer });
    M.layer++; M.passes = 0; if (TNU) M.wagonsLeft += 8;
    if (M.layer >= M.layers) { M.done = true; if (lv === 2) { if (M.touch > 4) hurt('medium', 'wetWall'); else if (M.touch === 0) ev({ k: 'score', why: 'dry', pts: gain(ML.pts.dry), grade: 'gold' }); } ev({ k: 'filled' }); }
    else { M.line += ML.layerUp; ev({ k: 'line', y: M.line }); }
  }
  // ── level C: dig, the berm flag, the rain ──
  M.setFlag = (x) => { if (lv !== 3) return false; M.flag = Math.max(1, Math.min(W - 2, Math.round(x))); ev({ k: 'flag', x: M.flag }); return true; };
  M.dig = (x, y) => {
    if (lv !== 3 || M.flag == null) return false; x = Math.round(x); y = Math.round(y);
    const c = at(x, y); if (c !== CELL.packed && c !== CELL.loose && c !== CELL.wet) { if (c === CELL.rock) ev({ k: 'clink', x, y }); return false; }
    if (y < 3 || inPit(x, y)) return false;
    // only an exposed cell can be dug (air above or beside)
    if (solid(at(x, y + 1)) && solid(at(x - 1, y)) && solid(at(x + 1, y))) return false;
    set(x, y, CELL.air);
    const fy = top(M.flag) + 1; if (fy < H) set(M.flag, fy, CELL.loose);
    M.settle(6); M.bermPacked = false; ev({ k: 'dig', x, y }); return true;
  };
  /** a tap on the berm packs it */
  M.packBerm = () => {
    if (lv !== 3 || M.flag == null) return false; let n = 0;
    for (let x = M.flag - 3; x <= M.flag + 3; x++) for (let y = 3; y < H; y++) if (at(x, y) === CELL.loose) { set(x, y, CELL.packed); n++; }
    if (n >= 3 && !M.bermPacked && !M.bermPts) { M.bermPts = true; ev({ k: 'score', why: 'berm', pts: gain(ML.pts.berm), grade: 'good' }); }
    M.bermPacked = true; ev({ k: 'bermPacked', n }); return n > 0;
  };
  /** the cloud: start the rain (step() runs it; M.rain.done when counted) */
  M.cloud = () => { if (lv !== 3 || (M.rain && !M.rain.done)) return false; M.drops = []; M.rain = { t: 0, spawned: 0, pit: 0, soaked: 0, done: false }; ev({ k: 'rain' }); return true; };
  const dropAt = new Map(); const key = (x, y) => y * W + x;
  function rainStep() {
    const r = M.rain; r.t += DT;
    const total = ML.rain.drops;
    if (r.t <= ML.rain.secs) { const want = Math.min(total, Math.floor((r.t / ML.rain.secs) * total)); while (r.spawned < want) { spawn(); r.spawned++; } }
    dropAt.clear(); for (const d of M.drops) dropAt.set(key(d.x, d.y), d);
    const free = (x, y) => x >= 0 && x < W && y >= 0 && (y >= H || (at(x, y) === CELL.air || at(x, y) === CELL.rubble)) && !dropAt.has(key(x, y));
    M.drops.sort((a, b) => a.y - b.y);
    const keep = [];
    for (const d of M.drops) {
      dropAt.delete(key(d.x, d.y));
      let moved = false;
      if (free(d.x, d.y - 1)) { d.y--; moved = true; }
      else {
        // soaked by loose earth under it
        const under = at(d.x, d.y - 1);
        if ((under === CELL.loose) && R() < ML.rain.soak) { r.soaked++; set(d.x, d.y - 1, CELL.wet); continue; }
        for (const s of [d.dir, -d.dir]) { if (free(d.x + s, d.y - 1)) { d.x += s; d.y--; d.dir = s; moved = true; break; } }
        if (!moved) for (const s of [d.dir, -d.dir]) { if (free(d.x + s, d.y)) { d.x += s; d.dir = s; moved = true; break; } }
      }
      d.still = moved ? 0 : d.still + 1;
      dropAt.set(key(d.x, d.y), d); keep.push(d);
    }
    M.drops = keep;
    // the pit drains: one drop every 2 steps, the lowest first
    if (M.tick % 2 === 0) { const inP = M.drops.filter((d) => inPit(d.x, d.y)).sort((a, b) => a.y - b.y)[0]; if (inP) { r.pit++; M.drops.splice(M.drops.indexOf(inP), 1); dropAt.delete(key(inP.x, inP.y)); } }
    if (r.t >= ML.rain.secs + ML.rain.settle) count();
  }
  function spawn() {
    for (const dx of [0, -1, 1, -2]) { const x = C.inlet + dx, y = H - 1; if (x < W && !dropAt.has(key(x, y)) && at(x, y) === CELL.air) { const d = { x, y, dir: R() < 0.5 ? -1 : 1, still: 0 }; M.drops.push(d); dropAt.set(key(x, y), d); return; } }
    M.rain.soaked++;   // no room at the inlet: it soaks into the Mount's rock edge
  }
  function count() {
    const r = M.rain; r.done = true;
    let foot = 0, puddle = 0; const puddles = []; const seen = new Set(), rest = [];
    for (const d of M.drops) if (inPit(d.x, d.y)) r.pit++; else if (d.x <= 1) foot++; else rest.push(d);
    const by = new Map(rest.map((d) => [key(d.x, d.y), d]));
    for (const d of rest) {
      const k0 = key(d.x, d.y); if (seen.has(k0)) continue;
      const grp = [], q = [d]; seen.add(k0);
      while (q.length) { const e = q.pop(); grp.push(e); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = key(e.x + dx, e.y + dy); if (by.has(k) && !seen.has(k)) { seen.add(k); q.push(by.get(k)); } } }
      if (grp.length >= ML.rain.puddle) { puddle += grp.length; puddles.push({ x: Math.round(grp.reduce((s, e) => s + e.x, 0) / grp.length), y: Math.min(...grp.map((e) => e.y)), n: grp.length }); }
    }
    const soaked = ML.rain.drops - r.pit - foot - puddle;
    const stable = r.pit >= ML.rain.pit && foot <= ML.rain.foot && puddles.length === 0;
    M.lastRain = { pit: r.pit, foot, puddle, puddles, soaked, stable };
    ev({ k: 'counted', ...M.lastRain });
  }
  M.step = (dt) => {
    M.acc += dt; let n = 0;
    while (M.acc >= DT && n < 12) {
      M.acc -= DT; n++; M.tick++;
      if (M.wagon && M.wagon.arrive > 0) M.wagon.arrive = Math.max(0, M.wagon.arrive - DT);
      if (M.wagon && M.wagon.load > 0 && M.tiltT > 0.05 && !(M.wagon.arrive > 0)) {
        M.wagon.f = (M.wagon.f || 0) + ML.rate * M.tiltT * DT;
        while (M.wagon.f >= 1 && M.wagon.load > 0) {
          M.wagon.f -= 1; const x = M.wagon.x + ((M.wagon.load % 3) - 1), y = H - 1;
          if (at(x, y) === CELL.air) { set(x, y, M.wagon.kind === 'rubble' ? CELL.rubble : CELL.loose); M.wagon.load--; }
          else break;
        }
        if (!M.wagon.load) { ev({ k: 'wagonEmpty', pt: M.wagon.pt }); M.wagon = null; }
      }
      settleStep(); stain();
      if (M.rain && !M.rain.done) rainStep();
    }
  };
  /** the end of the visit: level C applies the last rain; then the oxen cross */
  M.finish = () => {
    if (M.finished) return M.result(); M.finished = true;
    if (lv === 3) {
      const L = M.lastRain;
      if (L) {
        if (L.foot > ML.rain.foot) hurt('medium', 'footCrack');
        for (const p of L.puddles) M.pockets.push([p.x, Math.max(0, p.y - 1)]);
        if (L.stable) { M.stable = true; ev({ k: 'score', why: 'stable', pts: gain(ML.pts.stable), grade: 'gold' }); ev({ k: 'stable' }); }
      }
      M.done = !!L;
    }
    // the oxen: loose earth under packed (a buried pocket), a wet cell, a puddle's place
    const soft = [];
    for (let x = 0; x < W; x++) { const t = top(x); for (let y = 0; y <= t; y++) { const c = at(x, y); if ((c === CELL.loose && y < t && at(x, y + 1) === CELL.packed) || (c === CELL.wet && x > 0)) { soft.push([x, y]); break; } } }
    for (const p of M.pockets) if (!soft.some((s) => s[0] === p[0])) soft.push(p);
    M.oxen = { sink: soft.map((p) => p[0]).sort((a, b) => a - b) };
    if (!soft.length && M.done) ev({ k: 'score', why: 'oxen', pts: gain(ML.pts.oxen), grade: 'gold' });
    ev({ k: 'oxen', sink: M.oxen.sink });
    return M.result();
  };
  M.result = () => {
    const share = M.max ? Math.min(1, M.pts / M.max) : 0, big = M.dmg.medium + M.dmg.severe;
    const stars = !M.done ? 0 : !big && share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, max: M.max, dmg: { ...M.dmg }, perfect: stars === 3 && !M.dmg.light && M.pts === M.max,
      touch: M.touch, soft: M.oxen ? M.oxen.sink.length : null, rain: M.lastRain, stable: M.stable };
  };
  return M;
}
