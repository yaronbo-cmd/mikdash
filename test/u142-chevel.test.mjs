// ── u142 ── "חבל המידה": the pure engine (src/game/ulam/chevel/model.js, levels.js) against docs/specs/mischakei-beinayim-he.md v4 §5.
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeChevel, startPositions, buildMap, disc, resolveClaims, gradeOf, N, DT, CFG } from '../src/game/ulam/chevel/model.js';
import { LEVELS, levelOf, goalsOf } from '../src/game/ulam/chevel/levels.js';
import { CHEVEL } from '../src/game/ulam/chevel/index.js';

const C = (x, y) => y * N + x;
const XY = (c) => [c % N, (c / N) | 0];
const PLOT = disc(4);

test('the 12 maps: the table literally (seeds 5101–5112, the opponents, the thresholds of §5.2)', () => {
  assert.equal(LEVELS.length, 12);
  LEVELS.forEach((L, i) => assert.equal(L.seed, 5101 + i));
  assert.deepEqual(LEVELS.map((L) => L.opp.join('')), ['zz', 'zz', 'zz', 'zzh', 'zhz', 'hzh', 'zhcz', 'zchz', 'hczh', 'zchcz', 'hczch', 'hchcz']);
  // ── u142 review round 1 ── רגיל / טוב as the spec; מושלם lowered per level on 6–12 after measuring (never below טוב + 10)
  assert.deepEqual([1, 4, 7, 10].map(goalsOf), [{ ok: 20, good: 35, perfect: 50 }, { ok: 25, good: 40, perfect: 60 }, { ok: 25, good: 45, perfect: 55 }, { ok: 30, good: 50, perfect: 60 }]);
  assert.deepEqual(goalsOf(12), goalsOf(10));
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => goalsOf(n).perfect), [50, 50, 50, 60, 60, 50, 55, 55, 55, 60, 60, 60]);
  for (let n = 1; n <= 12; n++) assert.ok(goalsOf(n).perfect >= goalsOf(n).good + 10);
  assert.equal(levelOf(1).oppSpeed, 7);
  assert.deepEqual(levelOf(3).zLW, [5, 8]);
  assert.deepEqual(levelOf(9).wall.gap, [20, 29]);
  const lv = CHEVEL.levels();
  assert.equal(lv.length, 12);
  assert.equal(lv[0].goals.ok, '20% מהרחבה');
  assert.ok(lv.every((l) => !l.locked));
  const locked = CHEVEL.levels({ best: { 1: 'ok', 2: 'fail' } });
  assert.deepEqual(locked.slice(0, 4).map((l) => l.locked), [false, false, true, true]);
  assert.equal(CHEVEL.id, 'chevel'); assert.equal(CHEVEL.kind, 'levels'); assert.equal(CHEVEL.title, 'חבל המידה');
});

test('start positions: the player at (48,82); θi = 90° + 360°·i/(n+1), i = 1…n, radius 34, rounded half up', () => {
  for (let n = 2; n <= 5; n++) {
    const p = startPositions(n);
    assert.equal(p.length, n + 1);
    assert.deepEqual(p[0], [48, 82]);
    for (let i = 1; i <= n; i++) {
      const th = (90 + (360 * i) / (n + 1)) * Math.PI / 180;
      assert.deepEqual(p[i], [Math.floor(48 + 34 * Math.cos(th) + 0.5), Math.floor(48 + 34 * Math.sin(th) + 0.5)]);
    }
  }
  assert.deepEqual(startPositions(2), [[48, 82], [19, 31], [77, 31]]);
  assert.deepEqual(startPositions(3), [[48, 82], [14, 48], [48, 14], [82, 48]]);
  assert.deepEqual(startPositions(5).slice(1), [[19, 65], [19, 31], [48, 14], [77, 31], [77, 65]]);
  // no two start plots touch
  for (let n = 2; n <= 5; n++) { const p = startPositions(n); for (let a = 0; a <= n; a++) for (let b = a + 1; b <= n; b++) assert.ok(Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]) > 9); }
});

test('every map: no obstacle inside a start plot, every plot cell in the plaza, and every free cell reachable from every plot', () => {
  for (const L of LEVELS) {
    const map = buildMap(L);
    const starts = startPositions(L.opp.length);
    for (const [sx, sy] of starts) for (const [dx, dy] of PLOT) {
      const c = C(sx + dx, sy + dy);
      assert.equal(map.free[c], 1, `level ${L.id}: plot cell (${sx + dx},${sy + dy}) is not free`);
    }
    for (const [sx, sy] of starts) {
      const seen = new Uint8Array(N * N), q = [C(sx, sy)];
      seen[q[0]] = 1;
      for (let h = 0; h < q.length; h++) {
        const [x, y] = XY(q[h]);
        for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
          const n = C(nx, ny);
          if (!seen[n] && map.free[n]) { seen[n] = 1; q.push(n); }
        }
      }
      assert.equal(q.length, map.freeTotal, `level ${L.id}: not every free cell is reachable from (${sx},${sy})`);
    }
  }
});

test('the map pieces: the plaza circle, pillars of radius 2, the two-row wall with its 10-cell gap, stumbling stones on their circle', () => {
  const m1 = buildMap(levelOf(1));
  let inP = 0;
  for (let i = 0; i < N * N; i++) inP += m1.inPlaza[i];
  assert.ok(Math.abs(inP - Math.PI * 48 * 48) < 60, `plaza cells ${inP}`);
  assert.equal(m1.freeTotal, inP);
  const m3 = buildMap(levelOf(3));
  assert.equal(m3.freeTotal, inP - 13);   // one pillar: the 13 cells of the disc of radius 2
  assert.equal(m3.blocked[C(48, 48)], 1); assert.equal(m3.blocked[C(50, 48)], 1); assert.equal(m3.blocked[C(50, 49)], 0);
  const m7 = buildMap(levelOf(7));
  for (let x = 0; x < N; x++) {
    const gap = x >= 43 && x <= 52;
    assert.equal(m7.blocked[C(x, 48)], gap ? 0 : 1); assert.equal(m7.blocked[C(x, 49)], gap ? 0 : 1);
    assert.equal(m7.blocked[C(x, 47)], 0); assert.equal(m7.blocked[C(x, 50)], 0);
  }
  const m10 = buildMap(levelOf(10)), m11 = buildMap(levelOf(11)), m12 = buildMap(levelOf(12));
  assert.equal(m10.stones.length, 12); assert.equal(m11.stones.length, 16); assert.equal(m12.stones.length, 12);
  assert.deepEqual(m10.stones[0], [68, 48]);
  assert.deepEqual(m12.stones[0], [Math.floor(48 + 20 * Math.cos(Math.PI / 12) + 0.5), Math.floor(48 + 20 * Math.sin(Math.PI / 12) + 0.5)]);
  for (const m of [m10, m11, m12]) for (const [x, y] of m.stones) assert.equal(m.free[C(x, y)], 1);
});

test('start: plots of radius 4 (49 cells, ~0.7% of the plaza); percent = my cells / all free cells', () => {
  const M = makeChevel({ level: 2 });
  for (const k of M.kohanim) assert.equal(k.cells, 49);
  M.step();
  assert.ok(Math.abs(M.pct - (100 * 49) / M.map.freeTotal) < 1e-9);
  assert.ok(M.pct > 0.6 && M.pct < 0.75);
  assert.equal(M.kohanim[0].cell, C(48, 82));
});

test('movement: 8 cells/s, level 1 opponents 7, hunters on levels 10–12 8.5 (else 8); the turn is at most 300°/s', () => {
  assert.deepEqual(makeChevel({ level: 1 }).kohanim.map((k) => k.speed), [8, 7, 7]);
  assert.deepEqual(makeChevel({ level: 2 }).kohanim.map((k) => k.speed), [8, 8, 8]);
  assert.deepEqual(makeChevel({ level: 7 }).kohanim.map((k) => k.speed), [8, 8, 8, 8, 8]);
  assert.deepEqual(makeChevel({ level: 10 }).kohanim.map((k) => k.speed), [8, 8, 8.5, 8, 8.5, 8]);
  const M = makeChevel({ level: 2, manual: true });
  const p = M.player;
  M.test.place(0, 48.5, 82.5, 0);
  M.input(Math.PI / 2);
  M.step();
  assert.ok(Math.abs(p.a - (5 * Math.PI) / 180) < 1e-9);
  assert.ok(Math.abs(Math.hypot(p.x - 48.5, p.y - 82.5) - 8 / 60) < 1e-9);
  for (let i = 0; i < 17; i++) M.step();
  assert.ok(Math.abs(p.a - Math.PI / 2) < 1e-9);
});

test('the plaza edge: a head pushed against it slides along it and never leaves the plaza', () => {
  const M = makeChevel({ level: 2, manual: true });
  const p = M.player;
  M.test.place(0, 48.5, 92.5, Math.PI / 3);
  M.input(Math.PI / 3);   // down and to the right, into the rim
  const x0 = p.x;
  for (let i = 0; i < 120 && !M.over; i++) { M.step(); assert.equal(M.map.free[p.cell], 1); }
  assert.ok(p.x - x0 > 4, 'it slid along the rim');
});

/** an independent check of the closing: flood from outside the plaza over all that is not (mine ∪ trail) */
function expectedCapture(M, id, trailCells) {
  const block = new Uint8Array(N * N);
  for (let c = 0; c < N * N; c++) if (M.owner[c] === id) block[c] = 1;
  for (const c of trailCells) block[c] = 1;
  const seen = new Uint8Array(N * N), q = [];
  for (let c = 0; c < N * N; c++) {
    const [x, y] = XY(c);
    if ((!M.map.inPlaza[c] || x === 0 || y === 0 || x === N - 1 || y === N - 1) && !block[c]) { seen[c] = 1; q.push(c); }
  }
  for (let h = 0; h < q.length; h++) {
    const [x, y] = XY(q[h]);
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
      const n = C(nx, ny);
      if (!seen[n] && !block[n]) { seen[n] = 1; q.push(n); }
    }
  }
  const got = new Set();
  for (let c = 0; c < N * N; c++) if (M.map.free[c] && !seen[c] && M.owner[c] !== id) got.add(c);
  return got;
}

test('closing: a real loop takes exactly the enclosed cells plus the trail, and the trail resets', () => {
  const M = makeChevel({ level: 2, manual: true });
  const p = M.player;
  const before = new Set();
  for (let c = 0; c < N * N; c++) if (M.owner[c] === 0) before.add(c);
  // up 9 cells, right 8, down home
  M.input(-Math.PI / 2);
  while (p.y > 73.5) M.step();
  M.input(0);
  while (p.x < 56.5) M.step();
  M.input(Math.PI / 2);
  while (p.y < 80.5) M.step();
  M.input(Math.PI);
  let exp = null, close = null;
  for (let i = 0; i < 400 && !close; i++) {
    exp = expectedCapture(M, 0, p.trail.slice());   // the step that closes enters an own cell straight from the trail
    M.step();
    close = M.drain().find((e) => e.k === 'close' && e.id === 0);
  }
  assert.ok(close, 'the loop closed');
  assert.equal(p.trail.length, 0);
  assert.ok(!M.trail.includes(0));
  const got = new Set(close.cells);
  assert.deepEqual([...got].sort((a, b) => a - b), [...exp].sort((a, b) => a - b));
  const now = new Set();
  for (let c = 0; c < N * N; c++) if (M.owner[c] === 0) now.add(c);
  for (const c of before) assert.ok(now.has(c));
  assert.equal(now.size, before.size + got.size);
  // the inside of the rectangle the head walked is all mine now, outside is not
  for (let y = 75; y <= 78; y++) for (let x = 50; x <= 55; x++) assert.ok(now.has(C(x, y)), `(${x},${y}) taken`);
  assert.ok(!now.has(C(60, 70)) && !now.has(C(45, 70)));
});

test('closing by hand: a fixed trail around a block — enclosed + trail, even cells an opponent owned', () => {
  const M = makeChevel({ level: 2, manual: true });
  // a ring trail from the plot's top (48,78) up to y = 70 and back: x 44..52, y 70..77, the ring's cells as the trail, its feet on the plot's row y = 80
  const tr = [];
  for (let y = 80; y >= 70; y--) tr.push(C(44, y));
  for (let x = 45; x <= 51; x++) tr.push(C(x, 70));
  for (let y = 70; y <= 80; y++) tr.push(C(52, y));
  M.test.setOwner(C(48, 73), 1);   // an opponent's cell inside the ring
  M.test.setTrail(0, tr);
  const exp = expectedCapture(M, 0, tr);
  for (const c of tr) assert.ok(exp.has(c));
  assert.ok(exp.has(C(48, 73)) && exp.has(C(46, 72)) && !exp.has(C(43, 72)) && !exp.has(C(53, 72)));
  const got = new Set(M.capture(M.player, tr));
  assert.deepEqual([...got].sort((a, b) => a - b), [...exp].sort((a, b) => a - b));
  // exactly: the trail, plus x 45..51 × y 71..79 minus the plot's own cells there
  let inside = 0;
  for (let y = 71; y <= 79; y++) for (let x = 45; x <= 51; x++) if (M.owner[C(x, y)] !== 0) inside++;
  assert.equal(got.size, tr.length + inside);
});

test('a head in another\'s trail: the trail\'s owner is out (his land wiped); back after 4 s at the free place farthest from me', () => {
  const M = makeChevel({ level: 2, manual: true });
  const o = M.kohanim[1];
  M.test.setTrail(1, [C(30, 60), C(31, 60), C(32, 60)]);
  M.test.place(1, 32.5, 60.5, 0);
  M.test.place(0, 31.5, 61.06, -Math.PI / 2);
  M.input(-Math.PI / 2);
  M.inputs[2] = null;
  M.step();
  const out = M.drain().find((e) => e.k === 'out');
  assert.deepEqual([out.id, out.why, out.by], [1, 'cut', 0]);
  assert.equal(o.alive, false); assert.equal(o.cells, 0); assert.equal(o.trail.length, 0);
  assert.ok(!M.owner.includes(1) && !M.trail.includes(1));
  assert.equal(M.over, null);
  let n = 0;
  while (o.respawnT > DT + 1e-9) { M.step(); n++; }
  // the expected place, by brute force, from the player's cell now
  const pc = M.player.cell;
  let best = -1, bd = -1;
  for (let c = 0; c < N * N; c++) {
    const [x, y] = XY(c);
    let ok = true;
    for (const [dx, dy] of PLOT) { const nx = x + dx, ny = y + dy; const q = C(nx, ny); if (nx < 0 || ny < 0 || nx >= N || ny >= N || !M.map.free[q] || M.owner[q] >= 0 || M.trail[q] >= 0) { ok = false; break; } }
    if (!ok) continue;
    const [px, py] = XY(pc), d = (x - px) ** 2 + (y - py) ** 2;
    if (d > bd) { bd = d; best = c; }
  }
  M.step(); n++;
  assert.equal(n, 240, 'four seconds');
  assert.equal(o.alive, true);
  assert.equal(o.cell, best);
  assert.equal(o.cells, 49);
});

test('a head in its own trail is out (the round ends); brushing back into the rope\'s last cells is not', () => {
  const M = makeChevel({ level: 2, manual: true });
  M.test.setTrail(0, [C(40, 66), C(40, 65), C(40, 64), C(41, 64), C(42, 64), C(42, 65), C(42, 66), C(41, 66)]);
  M.test.place(0, 41.06, 66.5, Math.PI);
  M.input(Math.PI);
  M.step();
  assert.equal(M.over, 'caught'); assert.equal(M.overWhy, 'self');
  const M2 = makeChevel({ level: 2, manual: true });
  M2.test.setTrail(0, [C(40, 66), C(41, 66), C(42, 66)]);
  M2.test.place(0, 42.06, 66.5, Math.PI);   // back into (41,66), one of the last three
  M2.input(Math.PI);
  M2.step();
  assert.equal(M2.over, null);
});

test('two heads meet with open trails: the longer trail is out; equal → both; one without a trail → nothing (only a trail disqualifies)', () => {
  const setup = (lp, lo) => {
    const M = makeChevel({ level: 2, manual: true });
    M.test.setTrail(0, Array.from({ length: lp }, (_, i) => C(31 - lp + 1 + i, 60)));
    M.test.place(0, 31.94, 60.5, 0); M.input(0);
    M.test.setTrail(1, Array.from({ length: lo }, (_, i) => C(33 + lo - 1 - i, 60)));
    M.test.place(1, 33.06, 60.5, Math.PI); M.inputs[1] = Math.PI;
    M.step();
    return M;
  };
  let M = setup(2, 2);
  assert.equal(M.player.cell, C(32, 60)); assert.equal(M.kohanim[1].cell, C(32, 60));
  assert.equal(M.over, 'caught'); assert.equal(M.overWhy, 'meet'); assert.equal(M.kohanim[1].alive, false);
  M = setup(2, 4);
  assert.equal(M.over, null); assert.equal(M.kohanim[1].alive, false);
  M = setup(5, 3);
  assert.equal(M.over, 'caught'); assert.equal(M.kohanim[1].alive, true);
  // the opponent in his own land (no trail), I walk into his head's cell with my trail open: nothing happens
  const M3 = makeChevel({ level: 2, manual: true });
  M3.test.place(1, 22.5, 31.5, 0); M3.inputs[1] = 0;   // inside his plot, walking into (23,31)
  M3.test.setTrail(0, [C(25, 31), C(24, 31)]);
  M3.test.place(0, 24.06, 31.5, Math.PI); M3.input(Math.PI);   // into (23,31), his land
  let met = false;
  for (let i = 0; i < 6; i++) { M3.step(); if (M3.player.cell === M3.kohanim[1].cell) met = true; }
  assert.ok(met, 'the two heads shared a cell');
  assert.equal(M3.over, null); assert.equal(M3.kohanim[1].alive, true);
  assert.ok(!M3.drain().some((e) => e.k === 'out'));
  // and inside my own land nobody can take me out: an opponent with an open trail walks through my head's cell
  const M4 = makeChevel({ level: 2, manual: true });
  M4.test.place(0, 48.5, 82.5, 0); M4.input(0);
  M4.test.setTrail(1, [C(46, 82)]);
  M4.test.place(1, 47.06, 82.5, 0); M4.inputs[1] = 0;
  for (let i = 0; i < 20; i++) M4.step();
  assert.equal(M4.over, null);
});

test('closing comes first: a head entering a trail in the step its owner closes disqualifies nobody', () => {
  const mk = (closes) => {
    const M = makeChevel({ level: 2, manual: true });
    M.test.setTrail(1, [C(24, 31), C(25, 31), C(25, 32), C(25, 33), C(24, 33), C(23, 33)]);
    M.test.place(1, 23.06, 33.5, closes ? Math.PI : Math.PI / 2); M.inputs[1] = closes ? Math.PI : Math.PI / 2;   // into (22,33), his land — or down, away
    M.test.place(0, 25.5, 30.94, Math.PI / 2); M.input(Math.PI / 2);   // into (25,31), his trail
    M.step();
    return M;
  };
  const a = mk(true);
  assert.equal(a.kohanim[1].alive, true);
  assert.equal(a.owner[C(25, 31)], 1);
  assert.equal(a.owner[C(24, 32)], 1, 'the enclosed cell');
  assert.equal(a.over, null);
  const b = mk(false);
  assert.equal(b.kohanim[1].alive, false);
});

test('simultaneous closings on the same cells: the smaller loop gets them, on a tie the lower id', () => {
  const r = resolveClaims([{ id: 0, cells: [1, 2, 3, 4, 5] }, { id: 2, cells: [4, 5, 6] }]);
  assert.deepEqual(r.get(2), [4, 5, 6]); assert.deepEqual(r.get(0), [1, 2, 3]);
  const t = resolveClaims([{ id: 3, cells: [7, 8, 9] }, { id: 1, cells: [9, 10, 11] }]);
  assert.deepEqual(t.get(1), [9, 10, 11]); assert.deepEqual(t.get(3), [7, 8]);
  const z = resolveClaims([{ id: 1, cells: [5, 6] }, { id: 0, cells: [6, 5] }]);
  assert.deepEqual(z.get(0), [6, 5]); assert.deepEqual(z.get(1), []);
  // in the engine: the opponent's small loop inside my big one, both closing in one step
  const M = makeChevel({ level: 2, manual: true });
  // my land: a column x 30..31, y 40..50; his land: x 34..35, y 43..47
  for (let y = 40; y <= 50; y++) for (const x of [30, 31]) M.test.setOwner(C(x, y), 0);
  for (let y = 43; y <= 47; y++) for (const x of [34, 35]) M.test.setOwner(C(x, y), 1);
  // my trail: from (32,40) right along y = 40 to (40,40), down to (40,50), left to (33,50); the head steps into (32,50)... my land is x ≤ 31
  const mine = [];
  for (let x = 32; x <= 40; x++) mine.push(C(x, 40));
  for (let y = 41; y <= 50; y++) mine.push(C(40, y));
  for (let x = 39; x >= 32; x--) mine.push(C(x, 50));
  M.test.setTrail(0, mine);
  M.test.place(0, 32.06, 50.5, Math.PI); M.input(Math.PI);   // into (31,50): home
  // his trail: from (36,43) right to (38,43), down to (38,47), left to (36,47); his head steps into (35,47): home
  const his = [C(36, 43), C(37, 43), C(38, 43), C(38, 44), C(38, 45), C(38, 46), C(38, 47), C(37, 47), C(36, 47)];
  M.test.setTrail(1, his);
  M.test.place(1, 36.06, 47.5, Math.PI); M.inputs[1] = Math.PI;
  M.step();
  const ev = M.drain().filter((e) => e.k === 'close');
  assert.equal(ev.length, 2);
  // his small loop keeps its trail and its inside; I take the rest of my ring, his old land included
  for (const c of his) assert.equal(M.owner[c], 1);
  assert.equal(M.owner[C(37, 45)], 1);
  assert.equal(M.owner[C(34, 45)], 0);
  assert.equal(M.owner[C(33, 42)], 0);
  assert.equal(M.owner[C(39, 49)], 0);
  assert.equal(M.kohanim[1].alive, true);
});

test('an opponent with 0 cells goes out and comes back after 4 s; one standing on taken land goes on with an open trail', () => {
  const M = makeChevel({ level: 2, manual: true });
  M.test.clearLand(1);
  M.step();
  assert.equal(M.kohanim[1].alive, false);
  for (let i = 0; i < 239; i++) M.step();
  assert.equal(M.kohanim[1].alive, false);
  M.step();
  assert.equal(M.kohanim[1].alive, true);
  assert.equal(M.kohanim[1].cells, 49);
  const M2 = makeChevel({ level: 2, manual: true });
  const o = M2.kohanim[1];
  M2.test.place(1, 19.5, 31.5, 0); M2.inputs[1] = 0;
  M2.test.setOwner(C(19, 31), 0); M2.test.setOwner(C(20, 31), 0);
  M2.step();
  assert.equal(o.alive, true);
  assert.ok(o.trail.length >= 1);
  assert.equal(M2.trail[o.trail[0]], 1);
});

test('a stumbling stone slows a head with an open trail to 60% for 1 s; not one in its own land', () => {
  const M = makeChevel({ level: 10, manual: true });
  const p = M.player;
  M.test.place(0, 67.94, 48.5, 0); M.input(0);
  M.step();
  assert.equal(p.cell, C(68, 48));
  assert.ok(Math.abs(p.slowT - 1) < 1e-9);
  const x0 = p.x; M.step();
  assert.ok(Math.abs(p.x - x0 - 0.6 * 8 / 60) < 1e-9);
  for (let i = 0; i < 60; i++) M.step();
  assert.equal(p.slowT, 0);
  const M2 = makeChevel({ level: 10, manual: true });
  M2.test.setOwner(C(68, 48), 0);
  M2.test.place(0, 67.94, 48.5, 0); M2.input(0);
  M2.step();
  assert.equal(M2.player.slowT, 0);
});

test('the opponents\' mind: escape to the nearest own cell, the hunter hunts a near trail, BFS in the fixed order around the own trail', () => {
  const M = makeChevel({ level: 2, manual: true });
  M.test.setTrail(1, [C(24, 31), C(25, 31), C(26, 31)]);
  M.test.place(1, 26.5, 31.5, 0);
  M.test.place(0, 30.5, 36.5, 0);   // ~6 cells from his trail; a careful one's R is 10
  const k = M.test.decide(1);
  assert.equal(k.mode, 'escape');
  assert.equal(k.target, C(23, 31));
  // the hunter (level 7, id 3 at (68,20)) and my open trail 9 cells from him, my land far away (── u142 review round 1 ── the hunt
  // range is 10 cells now, was 14: a trail 11 cells away is not hunted)
  const H = makeChevel({ level: 7, manual: true });
  assert.equal(H.kohanim[3].ch, 'c');
  H.test.setTrail(0, [C(66, 29), C(67, 29), C(68, 29)]);
  H.test.place(0, 68.5, 29.5, 0);
  const h = H.test.decide(3);
  assert.equal(h.mode, 'hunt');
  assert.equal(h.target, C(68, 29));
  const F = makeChevel({ level: 7, manual: true });
  F.test.setTrail(0, [C(66, 31), C(67, 31), C(68, 31)]);
  F.test.place(0, 68.5, 31.5, 0);
  assert.notEqual(F.test.decide(3).mode, 'hunt');
  assert.equal(CFG.huntR142, 10); assert.equal(CFG.decideHunter, 0.45);
  // the BFS: the same path as an independent BFS with the order up, right, down, left
  const B = makeChevel({ level: 3, manual: true });
  const from = C(40, 40), to = C(57, 52);
  const path = B.test.bfs(0, from, to);
  const prev = new Int32Array(N * N).fill(-2), q = [from];
  prev[from] = -1;
  for (let i = 0; i < q.length; i++) {
    const [x, y] = XY(q[i]);
    for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) {
      const n = C(x + dx, y + dy);
      if (prev[n] !== -2 || !B.map.free[n]) continue;
      prev[n] = q[i]; q.push(n);
    }
  }
  const ind = [];
  for (let c = to; c !== from; c = prev[c]) ind.push(c);
  ind.reverse();
  assert.deepEqual(path, ind);
  assert.ok(path.every((c) => B.map.free[c]), 'around the pillar');
});

test('determinism: the same seed and the same inputs give the same state hash after 30 s; another seed differs', () => {
  const run = (seed) => {
    const M = makeChevel({ level: 7, seed });
    for (let i = 0; i < 30 * 60 && !M.over; i++) { M.input(i % 240 < 120 ? Math.sin(i / 40) * Math.PI : null); M.step(); }
    return M.hash();
  };
  assert.equal(run(5107), run(5107));
  assert.equal(makeChevel({ level: 7 }).seed, 5107);
  const a = makeChevel({ level: 9, auto: 'z' }), b = makeChevel({ level: 9, auto: 'z' });
  for (let i = 0; i < 1800; i++) { a.step(); b.step(); }
  assert.equal(a.hash(), b.hash());
  assert.notEqual(run(5107), run(777));
});

test('60 s of every level: no head ever leaves the plaza or enters a blocked cell', () => {
  for (const L of LEVELS) {
    const M = makeChevel({ level: L.id, auto: 'z' });
    for (let i = 0; i < 3600 && !M.over; i++) {
      M.step();
      for (const k of M.kohanim) if (k.alive) {
        assert.equal(M.map.free[k.cell], 1, `level ${L.id} kohen ${k.id} at ${XY(k.cell)}`);
        assert.equal(k.cell, Math.floor(k.y) * N + Math.floor(k.x));
      }
    }
  }
});

test('the result: by the peak of the round (kept after a loss); the round ends only when caught, at 100% or by finish()', () => {
  assert.equal(gradeOf(19.99, goalsOf(1)), 'fail'); assert.equal(gradeOf(20, goalsOf(1)), 'ok');
  assert.equal(gradeOf(35, goalsOf(1)), 'good'); assert.equal(gradeOf(50, goalsOf(1)), 'perfect');
  assert.equal(gradeOf(59.9, goalsOf(11)), 'good'); assert.equal(gradeOf(60, goalsOf(11)), 'perfect');
  const M = makeChevel({ level: 2, manual: true });
  M.step(); assert.equal(M.over, null);
  M.finish(); assert.equal(M.over, 'saved');
  const F = makeChevel({ level: 2, manual: true });
  for (let c = 0; c < N * N; c++) if (F.map.free[c]) F.test.setOwner(c, 0);
  F.step();
  assert.equal(F.over, 'full');
  assert.ok(F.drain().some((e) => e.k === 'full'));
});

test('a scripted player doing small safe loops reaches "רגיל" on level 1', () => {
  const M = makeChevel({ level: 1, auto: 'z' });
  const stamps = [];
  for (let i = 0; i < 4 * 60 * 60 && !M.over && M.peak < 20; i++) { M.step(); for (const e of M.drain()) if (e.k === 'stamp') stamps.push(e.grade); }
  assert.ok(M.peak >= 20, `peak ${M.peak.toFixed(1)}%`);
  assert.equal(M.grade(), 'ok');
  assert.deepEqual(stamps, ['ok']);
});

test('performance: a closing flood and an opponent decision stay far below a frame', () => {
  const M = makeChevel({ level: 11, auto: 'z' });
  let worst = 0;
  for (let i = 0; i < 60 * 60 && !M.over; i++) { const t = performance.now(); M.step(); worst = Math.max(worst, performance.now() - t); }
  assert.ok(worst < 16, `worst step ${worst.toFixed(2)} ms`);
});

test('CHEVEL.run never throws: no root → quit with no grade', async () => {
  const r = await CHEVEL.run({ level: 3, runId: 'x' });
  assert.equal(r.quit, true); assert.equal(r.grade, null); assert.equal(r.runId, 'x');
});
