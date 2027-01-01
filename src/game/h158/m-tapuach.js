/* ── build 158 ── h158/m-tapuach.js — station 6 "סילוק האברים והאפר לתפוח" (spec §3.6; wave 2 nusach 1 §ב, tools 9.0/9.1). Pure.
 * Tamid 2:1–2 ✓: "התחילו מעלין באפר על גבי התפוח"; "אברים ופדרים שלא נתעכלו מבערב, מסלקין אותם לצדי המזבח. אם אין הצדדין
 * מחזיקין, סודרין בסובב על הכבש"; "וברגלים לא היו מדשנין אותו, מפני שהוא נוי למזבח".
 *  · PART 1, PACKING (Unpacking + Tetris): 3–4 black remains (shapes, ash-covered, never flesh) go to the altar's SIDES — a narrow
 *    strip of SW × SH cells. The right thumb drags one, the left turns it 90°. What does not fit goes "to the sovev" (longer, fewer pts).
 *  · PART 2, THE CONE (From Dust / Sand Master — ChatGPT r1: PREDICTABLE material, not chaos): the ash lies in a G × G heightfield;
 *    a SWIPE moves the ash under it one cell along the swipe (a wave); after it the ash settles by its angle of repose (REPOSE): a
 *    side steeper than that slides down to the lower neighbour. Off the field = spilled. The two pyres' places (gold stones) must stay
 *    clean. LEVEL B: a HEAVY push (a long stroke of a tall cell) onto a side already at its angle = a small AVALANCHE; short soft strokes near
 *    the top do not to all four sides. LEVEL C (festival eve, from
 *    the day's board): a taller cone, "נוי למזבח".
 *  · SCORE: packing 40 (all in the sides) / 20 (one to the sovev) / 10; no spill 40; clean pyre places 40; the cone 40. No timer. */
export const TAP = { G: 9, REPOSE: 1.15, HEAVY: 0.55, TARGET: { 1: 2.2, 2: 2.8, 3: 3.6 }, CORE: 1, SPILL_OK: 0.04 };
export const SHAPES = Object.freeze({
  long: { name: 'ארוך', cells: [[0, 0], [1, 0], [2, 0]] },
  round: { name: 'עגול', cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
  angle: { name: 'זוויתי', cells: [[0, 0], [0, 1], [1, 1]] },
  broken: { name: 'שבור', cells: [[0, 0], [1, 0], [2, 0], [2, -1]] },
});
/** the sides strip and the remains by level and visit (fixed). Every set has an exact packing (test/b158-model checks) */
export function remainsFor(lv, n) {
  if (lv === 1) return { SW: 6, SH: 2, list: n % 2 ? ['angle', 'long', 'round'] : ['long', 'round', 'angle'] };
  return { SW: 7, SH: 2, list: n % 2 ? ['broken', 'round', 'angle', 'long'] : ['round', 'long', 'broken', 'angle'] };
}
export const rot = (cells, r) => { let c = cells.map(([x, y]) => [x, y]); for (let i = 0; i < ((r % 4) + 4) % 4; i++) c = c.map(([x, y]) => [-y, x]); const mx = Math.min(...c.map((q) => q[0])), my = Math.min(...c.map((q) => q[1])); return c.map(([x, y]) => [x - mx, y - my]); };
/** can the list fill the strip (a small search: used by the test, and by the act to say "it can all fit") */
export function packable(SW, SH, list) { return !!packPlan(SW, SH, list); }
/** one exact packing: [{ r, ax, ay }] per piece, or null */
export function packPlan(SW, SH, list) {
  const grid = Array.from({ length: SH }, () => Array(SW).fill(0)), plan = [];
  const fits = (cells, ax, ay) => cells.every(([x, y]) => x + ax >= 0 && x + ax < SW && y + ay >= 0 && y + ay < SH && !grid[y + ay][x + ax]);
  const put = (cells, ax, ay, v) => { for (const [x, y] of cells) grid[y + ay][x + ax] = v; };
  const go = (i) => { if (i >= list.length) return true; for (let r = 0; r < 4; r++) { const c = rot(SHAPES[list[i]].cells, r); for (let ay = 0; ay < SH; ay++) for (let ax = 0; ax < SW; ax++) if (fits(c, ax, ay)) { put(c, ax, ay, 1); plan[i] = { r, ax, ay }; if (go(i + 1)) { put(c, ax, ay, 0); return true; } put(c, ax, ay, 0); } } return false; };
  return go(0) ? plan.slice(0, list.length) : null;
}
/** the ash at the start: spread, fixed by the visit */
function ashFor(lv, n) {
  const G = TAP.G, h = Array.from({ length: G * G }, () => 0);
  const amt = lv === 1 ? 0.5 : lv === 2 ? 0.75 : 0.95;
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const e = x === 0 || y === 0 || x === G - 1 || y === G - 1; if (e) continue; h[y * G + x] = amt * (0.7 + 0.6 * (((x * 7 + y * 13 + n * 5) % 10) / 10)); }
  return h;
}
/** the two pyres' places on the field (cells): the great one east (x high), the second SW */
export const SPOTS = Object.freeze([[8, 3], [8, 4], [8, 5], [0, 7], [0, 8], [1, 8]]);

export function makeTapuach(o = {}) {
  const lv = o.lv | 0 || 1, n = o.n | 0, G = TAP.G;
  const R = remainsFor(lv, n);
  const M = {
    lv, n, G, events: [], pts: 0, done: false, phase: 'pack', SW: R.SW, SH: R.SH,
    pieces: R.list.map((s, i) => ({ i, s, r: 0, at: null, sovev: false })), grid: Array.from({ length: R.SH }, () => Array(R.SW).fill(-1)),
    h: ashFor(lv, n), total: 0, spilled: 0, avalanches: 0, max: o.scoreless ? 0 : 160, target: TAP.TARGET[lv], clean: true,
  };
  for (const [x, y] of SPOTS) M.h[y * G + x] = 0;
  M.total = M.h.reduce((a, b) => a + b, 0);
  M.sweep = lv === 1; M.waves = 0;   // (27.12: at the first level a stroke carries the ash all its way, and never past the middle: about ten good strokes)
  const emit = (e) => { M.events.push(e); return e; };
  const add = (k, why) => { if (o.scoreless) return; M.pts += k; emit({ k: 'score', grade: k >= 40 ? 'gold' : k >= 20 ? 'good' : 'ok', n: k, why }); };
  // ── part 1 ──
  M.cellsOf = (p) => rot(SHAPES[p.s].cells, p.r);
  M.turn = (i) => { const p = M.pieces[i]; if (!p || p.at || p.sovev) return null; p.r = (p.r + 1) % 4; emit({ k: 'turn', i, r: p.r }); return p.r; };
  M.canPut = (i, ax, ay) => { const p = M.pieces[i]; if (!p) return false; return M.cellsOf(p).every(([x, y]) => x + ax >= 0 && x + ax < M.SW && y + ay >= 0 && y + ay < M.SH && M.grid[y + ay][x + ax] < 0); };
  M.put = (i, ax, ay) => {
    if (M.phase !== 'pack') return null; const p = M.pieces[i]; if (!p || p.at || p.sovev) return null;
    if (!M.canPut(i, ax, ay)) { emit({ k: 'bounce', i }); return 'bounce'; }
    for (const [x, y] of M.cellsOf(p)) M.grid[y + ay][x + ax] = i;
    p.at = [ax, ay]; emit({ k: 'packed', i, at: p.at }); return endPack() || 'ok';
  };
  M.sovev = (i) => { if (M.phase !== 'pack') return null; const p = M.pieces[i]; if (!p || p.at || p.sovev) return null; p.sovev = true; emit({ k: 'sovev', i }); return endPack() || 'sovev'; };
  function endPack() {
    if (!M.pieces.every((p) => p.at || p.sovev)) return null;
    const sv = M.pieces.filter((p) => p.sovev).length;
    add(sv === 0 ? 40 : sv === 1 ? 20 : 10, 'pack'); emit({ k: 'packDone', sovev: sv });
    M.phase = 'cone'; return 'packDone';
  }
  // ── part 2 ──
  const SHARE = lv === 1 ? 0.7 : 0.86, idx = (x, y) => y * G + x, inF = (x, y) => x >= 0 && y >= 0 && x < G && y < G;
  const isSpot = (x, y) => SPOTS.some(([a, b]) => a === x && b === y);
  M.at = (x, y) => (inF(x, y) ? M.h[idx(x, y)] : 0);
  function moveAsh(x, y, nx, ny, amt) {
    if (amt <= 0) return;
    M.h[idx(x, y)] -= amt;
    if (!inF(nx, ny)) { M.spilled += amt; emit({ k: 'spill', x, y, amt }); return; }
    M.h[idx(nx, ny)] += amt;
  }
  function relax() {
    for (let it = 0; it < 40; it++) {
      let moved = false;
      for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) {
        if (M.h[idx(x, y)] <= 0.01) continue;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const a = M.h[idx(x, y)], nx = x + dx, ny = y + dy, b = inF(nx, ny) ? M.h[idx(nx, ny)] : 0;
          const d = a - b; if (d > TAP.REPOSE + 0.01) { moveAsh(x, y, nx, ny, (d - TAP.REPOSE) / 2); moved = true; }
        }
      }
      if (!moved) break;
    }
  }
  /** a swipe over cells `path` ([[x,y],…]) in direction (dx, dy) ∈ {−1,0,1}²: the ash under it moves one cell along; k = how much
   *  of it (a short, soft stroke 0.35 … a long one 0.8: the act reads it from the swipe's length) */
  M.swipe = (path, dx, dy, k = 0.8) => {
    if (M.phase !== 'cone' || M.done) return null;
    dx = Math.sign(dx); dy = Math.sign(dy); if (!dx && !dy) return null; M.waves++;
    if (M.sweep) return sweep(path, dx, dy);
    const seen = new Set(); let carried = 0, aval = false;
    for (const [x, y] of path) {
      const key = x + ',' + y; if (seen.has(key) || !inF(x, y)) continue; seen.add(key);
      const a = M.h[idx(x, y)]; if (a <= 0.01) continue;
      const nx = x + dx, ny = y + dy;
      const amt = a * Math.max(0.2, Math.min(0.8, k));
      if (lv >= 2 && inF(nx, ny) && k > TAP.HEAVY && amt > 0.4 && slope(nx, ny) >= TAP.REPOSE * 0.95) {   // a heavy push onto a side already at its angle: a small avalanche (level B, From Dust)
        const top = M.h[idx(nx, ny)] + amt; M.h[idx(x, y)] -= amt; M.h[idx(nx, ny)] = top * 0.4;
        for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) moveAshRaw(nx + ex, ny + ey, top * 0.15);
        M.avalanches++; aval = true; emit({ k: 'avalanche', x: nx, y: ny });
        continue;
      }
      moveAsh(x, y, nx, ny, amt); carried += amt;
    }
    relax(); dirtyCheck();
    emit({ k: 'wave', carried, aval });
    if (coneOk()) finishCone();
    return aval ? 'avalanche' : 'wave';
  };
  /** level 1: the cells under the stroke, in its order; each one's ash goes on to the next, up to the middle line */
  function sweep(path, dx, dy) {
    const c = (G - 1) / 2, by = new Map(); for (const [x, y] of path) if (inF(x, y)) by.set(x + ',' + y, [x, y]);
    const at = (x, y) => (x - c) * dx + (y - c) * dy, L = [...by.values()].sort((a, b) => at(a[0], a[1]) - at(b[0], b[1])); let carried = 0;
    for (const [x, y] of L) { if (at(x, y) >= 0) break; const amt = M.h[idx(x, y)] * 0.9; if (amt <= 0.005 || isSpot(x + dx, y + dy)) continue; moveAsh(x, y, x + dx, y + dy, amt); carried += amt; }
    relax(); dirtyCheck(); emit({ k: 'wave', carried, aval: false }); if (coneOk()) finishCone(); return 'wave';
  }
  /** how much of the apple stands (0..1), and the fullest cell far from the middle (where the next stroke should begin) */
  M.progress = () => (M.done ? 1 : Math.min(0.99, 0.5 * Math.min(1, M.centre() / M.target) + 0.5 * Math.min(1, M.coneShare() / SHARE)));
  M.edge = () => { const c = (G - 1) / 2; let b = [1, c], v = -1; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const q = M.h[idx(x, y)] * (x === c || y === c ? 1.5 : 1) * Math.max(Math.abs(x - c), Math.abs(y - c)); if (Math.max(Math.abs(x - c), Math.abs(y - c)) > 2 && q > v) { v = q; b = [x, y]; } } return b; };
  function slope(x, y) { let lo = 1e9; for (const [ex, ey] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) lo = Math.min(lo, M.at(x + ex, y + ey)); return M.at(x, y) - lo; }
  function moveAshRaw(x, y, amt) { if (!inF(x, y)) { M.spilled += amt; emit({ k: 'spill', amt }); return; } M.h[idx(x, y)] += amt; }
  function dirtyCheck() { const d = SPOTS.some(([x, y]) => M.h[idx(x, y)] > 0.05); if (d && M.clean) emit({ k: 'dirty' }); M.dirty = d; if (d) M.clean = false; }
  M.isDirty = () => SPOTS.some(([x, y]) => M.h[idx(x, y)] > 0.05);
  M.centre = () => { const c = (G - 1) / 2; return M.h[idx(c, c)]; };
  M.coneShare = () => { const c = (G - 1) / 2; let core = 0, all = 0; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const v = M.h[idx(x, y)]; all += v; if (Math.max(Math.abs(x - c), Math.abs(y - c)) <= TAP.CORE + 1) core += v; } return all ? core / all : 0; };
  function coneOk() { return M.centre() >= M.target && M.coneShare() >= SHARE && !M.isDirty(); }
  function finishCone() {
    const spill = M.spilled / Math.max(0.001, M.total);
    add(spill <= TAP.SPILL_OK ? 40 : spill <= 0.12 ? 20 : 10, 'spill');
    add(M.clean ? 40 : 20, 'spots');
    add(M.avalanches === 0 ? 40 : M.avalanches <= 1 ? 20 : 10, 'cone');
    M.done = true; M.phase = 'end'; emit({ k: 'cone', h: M.centre() }); emit({ k: 'done' });
  }
  M.result = () => {
    const share = M.max ? M.pts / M.max : 1;
    const stars = share >= 0.8 ? 3 : share >= 0.5 ? 2 : 1;
    return { stars, share, pts: M.pts, perfect: M.max > 0 && M.pts >= M.max, dmg: { light: 0, medium: 0 }, out: { cone: +M.centre().toFixed(2), noy: lv === 3 } };
  };
  M.snapshot = () => (M.phase === 'cone' ? { phase: 'cone', h: M.h.slice(), pts: M.pts, spilled: M.spilled, pieces: M.pieces } : null);
  M.restore = (d) => { if (!d) return; M.phase = 'cone'; M.h = d.h; M.pts = d.pts | 0; M.spilled = +d.spilled || 0; M.pieces = d.pieces || M.pieces; };
  return M;
}
