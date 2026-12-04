// ── u153 ── test/u153-arba.test.mjs — "ארבע בנדבך" without a browser (spec gal-4 §6.1, §2, §10.1):
// the rules in every direction, PopOut (the column drops, "the popper wins", a full board must pop), the cornerstone after a
// pop, the rock, the bitboard engine against the rules, the builder's determinism (same board → same column, sliced or not),
// the node cap, the immediate-threat definition, grades 1–3, all 30 puzzles (independent solver, all branches, the right first
// moves, the builder answers like the solver), the grade definitions, the stations, the contract, no Math.random, no divine name.
//   node --test test/u153-arba.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import * as RL from '../src/game/ulam/arba/rules.js';
import * as E from '../src/game/ulam/arba/engine.js';
import { PUZZLES, puzzleOf } from '../src/game/ulam/arba/puzzles.js';
import { STATIONS, TABLE, CAL, BOSSES, gradeRange, gradeMatch, gradeBoss, gradePuzzle, bossOver, starterOf, targetOf, featuresOf, goalsOf } from '../src/game/ulam/arba/levels.js';
import { botMove, playMatch, playPuzzle, DEPTH } from '../src/game/ulam/arba/bot.js';
import { verifyPuzzle } from '../tools/p153-arba-solve.mjs';
import { ARBA, scoreOf } from '../src/game/ulam/arba/index.js';
import { FACTS, STONE } from '../src/game/ulam/arba/art.js';

const B = (rows) => RL.boardFrom(rows);
function mul(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ── the rules
test('rules: four in every direction (across, up, both slants), and three is not four', () => {
  const cases = [
    ['.......', '.......', '.......', '.......', '.......', 'xxxx...'],
    ['.......', '.......', '...x...', '...x...', '...x...', '...x...'],
    ['.......', '.......', '...x...', '..xo...', '.xoo...', 'xooo...'],
    ['.......', '.......', 'x......', 'ox.....', 'oox....', 'ooox...'],
  ];
  for (const rows of cases) {
    const b = B(rows);
    assert.ok(RL.hasFour(b, 0), rows.join('|'));
    assert.ok(!RL.hasFour(b, 1));
    let found = false; for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) if (b[r][c] === 0 && RL.winAt(b, r, c)) found = true;
    assert.ok(found);
  }
  const three = B(['.......', '.......', '.......', '.......', '.......', 'xxx.xxx']);
  assert.ok(!RL.hasFour(three, 0));
  const r = RL.play(three, { t: 'd', c: 3 }, 0);
  assert.equal(r.winner, 0); assert.equal(r.r, 5); assert.equal(r.cells.length, 7);
  assert.equal(RL.WINDOWS.length, 69);
  // copied from four.js: rowFor / validCols / emptyBoard
  const e = RL.emptyBoard(); assert.equal(RL.rowFor(e, 3), 5); assert.deepEqual(RL.validCols(e), [0, 1, 2, 3, 4, 5, 6]);
});
test('rules: the cornerstone counts for BOTH sides in every win check; the rock for nobody, and stones stack on it', () => {
  const b2 = B(['.......', '.......', '.......', '.......', '.......', 'xx*.o..']);
  assert.equal(RL.play(b2, { t: 'd', c: 3 }, 0).winner, 0, 'x x * x is a four for x');
  const b3 = B(['.......', '.......', '.......', '.......', '.......', '.o*.oo.']);
  assert.equal(RL.play(b3, { t: 'd', c: 3 }, 1).winner, 1, 'o * o o is a four for o (the same stone)');
  const rock = B(['.......', '.......', '.......', '.......', '.......', 'xx#x...']);
  assert.ok(!RL.hasFour(rock, 0) && !RL.hasFour(rock, 1));
  assert.equal(RL.rowFor(rock, 2), 4, 'a stone lands on the rock');
  assert.equal(RL.doDrop(rock, 2, 1), 4);
});
void 0;

// ── PopOut
test('PopOut: popping your own bottom stone drops the column one row; only your own stone; the cornerstone cannot be popped', () => {
  const b = B(['.......', '.......', '.......', '...x...', '...o...', '...x...']);
  assert.ok(RL.canPop(b, 3, 0)); assert.ok(!RL.canPop(b, 3, 1)); assert.ok(!RL.canPop(b, 2, 0));
  const r = RL.play(b, { t: 'p', c: 3 }, 0);
  assert.deepEqual(RL.boardStr(r.b), ['.......', '.......', '.......', '.......', '...x...', '...o...']);
  const corner = B(['.......', '.......', '.......', '.......', '...x...', '...*...']);
  assert.deepEqual(RL.popCols(corner, 0), []); assert.deepEqual(RL.popCols(corner, 1), []);
  assert.deepEqual(RL.legalMoves(b, 0, true).filter((m) => m.t === 'p').map((m) => m.c), [3]);
  assert.deepEqual(RL.legalMoves(b, 0, false).filter((m) => m.t === 'p'), []);
});
test('PopOut: when a pop gives BOTH sides four, the popper wins (Hasbro); when only the other side, the other side wins', () => {
  // column 3 = (bottom→top) x, o, x; the bottom row 'ooo' + column 3, the row above 'xxx' + column 3
  const t = B(['.......', '.......', '.......', '...x...', 'xxxo...', 'ooox...']);
  // pop x at the bottom of column 3: col 3 becomes o (bottom), x (above) → bottom 'oooo' (o's four) and row 4 'xxxx' (x's four)
  const r = RL.play(t, { t: 'p', c: 3 }, 0);
  assert.ok(RL.hasFour(r.b, 0) && RL.hasFour(r.b, 1), 'both have four');
  assert.equal(r.winner, 0, 'the popper wins');
  // the engine agrees
  const E0 = E.Pos.from(t, 0, true); assert.equal(E0.make(7 + 3), E.MOVER_WINS);
  // only the other side gets four: the other side wins
  const t2 = B(['.......', '.......', '.......', '...x...', 'x.xo...', 'ooox...']);
  const r2 = RL.play(t2, { t: 'p', c: 3 }, 0);
  assert.ok(!RL.hasFour(r2.b, 0) && RL.hasFour(r2.b, 1)); assert.equal(r2.winner, 1);
  const E2 = E.Pos.from(t2, 0, true); assert.equal(E2.make(10), E.OTHER_WINS);
});
test('PopOut: a full board is not a draw: you must pop (and a regular game on a full board has no move)', () => {
  const full = B(['xoxoxox', 'xoxoxox', 'oxoxoxo', 'oxoxoxo', 'xoxoxox', 'xoxoxox']);
  assert.ok(RL.isFull(full));
  assert.deepEqual(RL.legalMoves(full, 0, false), []);
  const ms = RL.legalMoves(full, 0, true);
  assert.ok(ms.length > 0 && ms.every((m) => m.t === 'p'));
  const P = E.Pos.from(full, 0, true); assert.ok(E.legalOf(P).length > 0 && E.legalOf(P).every((m) => m >= 7));
  const Q = E.Pos.from(full, 0, false); assert.equal(E.legalOf(Q).length, 0);
  assert.equal(E.search(Q, { depth: 4 }).move, -1);
});
test('the cornerstone after a pop: it drops with its column and still counts for both', () => {
  // column 0 bottom-up: x, o, *; the second row from the bottom holds x x x at columns 1–3
  const b = B(['.......', '.......', '.......', '*......', 'oxxx...', 'xoxo...']);
  assert.ok(RL.settled(b) && !RL.hasFour(b, 0) && !RL.hasFour(b, 1));
  const r = RL.play(b, { t: 'p', c: 0 }, 0);   // the corner drops next to x x x: "*xxx" is x's four, and x popped
  assert.equal(r.b[4][0], RL.CORNER); assert.equal(r.winner, 0);
  assert.equal(E.Pos.from(b, 0, true).make(7), E.MOVER_WINS);
  // the same stone in a row with o o o is o's four
  const c1 = B(['.......', '.......', '.......', '.......', 'x......', '*ooo...']);
  assert.ok(RL.hasFour(c1, 1));
  const c2 = B(['.......', '.......', '.......', '.......', 'x......', '*xxx...']);
  assert.ok(RL.hasFour(c2, 0));
  const P = E.Pos.from(B(['.......', '.......', '.......', '.......', '*......', 'xooo...']), 0, true);
  assert.equal(P.make(7), E.OTHER_WINS, 'popping x under the corner gives o * o o o → o wins (x popped but has no four)');
});

// ── the engine against the rules
test('the bitboard engine agrees with the rules on 300 random games (drops, pops, corners, rocks), and make/unmake is exact', () => {
  for (let s = 1; s <= 300; s++) {
    const rnd = mul(s), pop = s % 2 === 0;
    let b = RL.emptyBoard();
    if (s % 5 === 0) b[5][Math.floor(rnd() * 7)] = RL.ROCK;
    if (s % 7 === 0) { const c = Math.floor(rnd() * 7), r = RL.rowFor(b, c); b[r][c] = RL.CORNER; }
    let side = 0;
    const P = E.Pos.from(b, side, pop, { maxPly: 0 });
    for (let k = 0; k < 60; k++) {
      const ms = RL.legalMoves(b, side, pop);
      if (!ms.length) break;
      const m = ms[Math.floor(rnd() * ms.length)];
      const k1 = P.k1, k2 = P.k2;
      const st0 = P.make(RL.moveInt(m)); P.unmake(RL.moveInt(m));
      assert.equal(P.k1, k1); assert.equal(P.k2, k2);
      const st = P.make(RL.moveInt(m));
      assert.equal(st0, st);
      const r = RL.play(b, m, side);
      b = r.b;
      assert.deepEqual(RL.boardStr(P.board()), RL.boardStr(b));
      const want = r.winner == null ? E.NONE : r.winner === side ? E.MOVER_WINS : E.OTHER_WINS;
      assert.equal(st, want, `seed ${s} move ${k}`);
      const fresh = E.Pos.from(b, 1 - side, pop, { maxPly: 0 });
      assert.equal(fresh.k1, P.k1); assert.equal(fresh.k2, P.k2);
      if (r.winner != null) break;
      side = 1 - side;
    }
  }
});
test('the search equals a plain negamax (same evaluation, no pruning, no table) on 40 positions, value and move', () => {
  const nm = (P, d, ply, ev) => {
    const ms = E.legalOf(P); if (!ms.length) return 0;
    if (P.dropWin() >= 0) return E.WIN - (ply + 1);
    if (d <= 0) return E.evaluate(P, ev, 0);
    let best = -Infinity;
    for (const m of ms) { const st = P.make(m); const v = st === E.MOVER_WINS ? E.WIN - (ply + 1) : st === E.OTHER_WINS ? -(E.WIN - (ply + 1)) : -nm(P, d - 1, ply + 1, ev); P.unmake(m); if (v > best) best = v; }
    return best;
  };
  let n = 0;
  for (let s = 1; n < 40; s++) {
    const rnd = mul(s * 13), pop = s % 3 === 0;
    const P = E.Pos.from(RL.emptyBoard(), 0, pop, { maxPly: 0 });
    let ok = true; const k = 4 + Math.floor(rnd() * 12);
    for (let i = 0; i < k; i++) { const ms = E.legalOf(P); if (P.make(ms[Math.floor(rnd() * ms.length)]) !== E.NONE) { ok = false; break; } }
    if (!ok) continue;
    const ev = [0, 1, 2][s % 3], d = 3 + (s % 2);
    const r = E.search(P, { depth: d, full: ev, fp: 0, cap: 1e9 });
    let bv = -Infinity, bm = -1;
    for (const m of E.legalOf(P)) { const st = P.make(m); const v = st === E.MOVER_WINS ? E.WIN - 1 : st === E.OTHER_WINS ? -(E.WIN - 1) : -nm(P, d - 1, 1, ev); P.unmake(m); if (v > bv) { bv = v; bm = m; } }
    assert.equal(r.score, bv); assert.equal(r.move, bm);
    n++;
  }
});

// ── the builder
test('the builder is deterministic: the same board → the same column, whatever came before, sliced or at once', () => {
  const boards = [RL.emptyBoard(), B(['.......', '.......', '.......', '...o...', '..xx...', '..oxo..']), B(['.......', '.......', '..x....', '..o.o..', '.xxox..', 'oxoxxo.'])];
  for (const g of [1, 2, 3, 4, 6, 8, 10]) for (const b of boards) {
    const one = E.builderMove(E.Pos.from(b, 1, false), g, [4, 3, 2, 5, 1, 6, 0]);
    // something else in between (a different search, filling the table)
    E.builderMove(E.Pos.from(boards[0], 0, true), 9);
    const two = E.builderMove(E.Pos.from(b, 1, false), g, [4, 3, 2, 5, 1, 6, 0]);
    const Sx = E.builderSearch(E.Pos.from(b, 1, false), g, [4, 3, 2, 5, 1, 6, 0]);
    let slices = 0; while (!Sx.step(E.SLICE)) slices++;
    assert.equal(one, two, `grade ${g}`); assert.equal(Sx.result.move, one, `grade ${g} sliced`);
    if (g === 10 && b === boards[0]) assert.ok(slices > 3, `a deep search really runs in slices (${slices})`);
  }
  // the preference list breaks ties: on an empty board grade 1 plays the list's first column
  assert.equal(E.builderMove(E.Pos.from(RL.emptyBoard(), 1, false), 1, [2, 3, 4, 1, 5, 0, 6]), 2);
  assert.equal(E.builderMove(E.Pos.from(RL.emptyBoard(), 1, false), 1, [4, 3, 2, 5, 1, 6, 0]), 4);
});
test('the node cap: no turn searches more than 200,000 nodes; the depth drops instead (the last complete depth answers)', () => {
  assert.equal(E.NODE_CAP, 200000);
  const P = E.Pos.from(RL.emptyBoard(), 1, true);
  const r = E.search(P, { depth: 12, full: 2 });
  assert.ok(r.nodes <= E.NODE_CAP + 14, `nodes ${r.nodes}`);
  assert.ok(r.depth < 12 && r.depth >= 6, `depth ${r.depth}`);
  assert.ok(r.move >= 0);
  const small = E.search(E.Pos.from(RL.emptyBoard(), 1, false), { depth: 12, full: 2, cap: 3000 });
  assert.ok(small.nodes <= 3000 + 14 && small.move >= 0);
  // the cap is a count, not a clock: twice the same
  assert.deepEqual(E.search(E.Pos.from(RL.emptyBoard(), 1, true), { depth: 12, full: 2 }), r);
});
test('the immediate threat (§2.7): a legal cell where the side\'s next drop makes four — and only a legal one', () => {
  const b = B(['.......', '.......', '.......', '.......', '...o...', '.ooox..']);
  assert.deepEqual(RL.threatCols(b, 1), [0]);
  const P = E.Pos.from(b, 0, false); assert.deepEqual(E.threats(P, 1), [0]);
  // a threat in the air (the cell under it is empty) is not immediate
  const air = B(['.......', '.......', '.......', '.ooo...', '.xxxo..', '.xxoxo.']);
  assert.ok(RL.settled(air));
  assert.equal(RL.threatCols(air, 1).includes(0), false, 'o o o in the air over an empty column 0: not immediate');
  assert.ok(RL.threatCols(air, 1).includes(4), 'column 4 is playable at that row: immediate');
  assert.deepEqual(E.threats(E.Pos.from(air, 0, false), 1), RL.threatCols(air, 1));
});
test('grades 1–3: 1 completes its own four; 2 also blocks yours; 3 also does not set a stone right under your four', () => {
  const own = B(['.......', '.......', '.......', '.......', 'xxx....', 'ooo.x..']);
  for (const g of [1, 2, 3]) assert.equal(E.builderMove(E.Pos.from(own, 1, false), g), 3);
  const block = B(['.......', '.......', '.......', '.......', '.......', 'xxx..o.']);
  assert.equal(E.builderMove(E.Pos.from(block, 1, false), 1), 3, 'grade 1 does not block: its own order (3 first)');
  const block2 = B(['.......', '.......', '.......', '.......', '.......', '.xxx.o.']);
  assert.equal(E.builderMove(E.Pos.from(block2, 1, false), 1), 3);
  assert.equal(E.builderMove(E.Pos.from(block2, 1, false), 2), 4, 'grade 2 blocks: of 0 and 4, the first in the fixed order');
  // under your four: x x x on the second row (cols 0–2); grade 3 will not fill (5,3), which would make (4,3) playable for x
  const under = B(['.......', '.......', '.......', '.......', 'xxx....', 'oox....']);
  assert.notEqual(E.builderMove(E.Pos.from(under, 1, false), 3), 3);
  assert.equal(E.builderMove(E.Pos.from(under, 1, false), 2), 3);
});

// ── the puzzles
test('all 30 puzzles: solved on ALL branches by the independent solver; the right first moves are exactly the listed ones', () => {
  assert.equal(PUZZLES.length, 30);
  assert.deepEqual(PUZZLES.map((p) => p.n), Array.from({ length: 30 }, (_, i) => 2 * i + 2));
  const kinds = {};
  for (const p of PUZZLES) {
    const v = verifyPuzzle(p);
    assert.ok(v.ok, `puzzle ${p.n}: ${v.errors.join('; ')}`);
    assert.equal(p.first.length, 1, `puzzle ${p.n} has a single first move`);
    const P = E.Pos.from(RL.boardFrom(p.board), 0, p.pop);
    assert.deepEqual(E.puzzleCorrectMoves(P, p.kind === 'block' ? 'block' : 'win', p.depth), p.first, `engine, puzzle ${p.n}`);
    kinds[p.kind] = (kinds[p.kind] || 0) + 1;
  }
  assert.deepEqual(kinds, { win: 21, block: 6, double: 3 });
  // the table of §2.5
  const kd = (n) => { const p = puzzleOf(n); return `${p.kind}${p.depth}${p.pop ? 'p' : ''}${p.board.some((r) => r.includes('*')) ? 'c' : ''}${p.board.some((r) => r.includes('#')) ? 'r' : ''}`; };
  assert.deepEqual([2, 4, 6].map(kd), ['win1', 'win1', 'win1']);
  assert.deepEqual([8, 10, 12].map(kd), ['block1', 'block1', 'block1']);
  assert.deepEqual([14, 16, 18].map(kd), ['win2', 'win2', 'win2']);
  assert.deepEqual([20, 22, 24].map(kd), ['double2', 'double2', 'double2']);
  assert.deepEqual([26, 28, 30].map(kd), ['win1p', 'win2p', 'win2p']);
  assert.deepEqual([32, 34].map(kd), ['win1c', 'win2c']);
  assert.deepEqual([36, 38, 40].map(kd), ['win3', 'win3', 'win3']);
  assert.deepEqual([42, 44, 46].map(kd), ['block2r', 'block2r', 'block2r']);
  assert.deepEqual([48, 50, 52, 54].map(kd), ['win3', 'win3p', 'win3c', 'win4r']);
  assert.deepEqual([56, 58, 60].map(kd), ['win4', 'win4', 'win4']);
});
test('the puzzles\' builder answers like the solver and within the node cap; a wrong move is answered and the puzzle restarts', () => {
  for (const p of PUZZLES) {
    const P = E.Pos.from(RL.boardFrom(p.board), 0, p.pop);
    const kind = p.kind === 'block' ? 'block' : 'win';
    const cnt = { n: 0 };
    E.puzzleCorrectMoves(P, kind, p.depth, cnt);
    for (const m of p.first) { const st = P.make(m); if (st === E.NONE && p.depth > 1) E.puzzleReply(P, kind, p.depth - 1, cnt); P.unmake(m); }
    assert.ok(cnt.n < E.NODE_CAP, `puzzle ${p.n}: ${cnt.n} nodes`);
  }
  // the depth-2 bot solves 2–12 and fails at least half of 48–60 (§2.9)
  assert.ok(PUZZLES.filter((p) => p.n <= 12).every((p) => playPuzzle(p, DEPTH.start)));
  const late = PUZZLES.filter((p) => p.n >= 48);
  assert.ok(late.filter((p) => !playPuzzle(p, DEPTH.start)).length >= late.length / 2);
  assert.ok(PUZZLES.every((p) => playPuzzle(p, 10)), 'the strong bot solves every puzzle');
});

// ── the grades (§2.6)
test('the grades: a match by the target (+3 = good), a hint caps at ok; a boss by the series; a puzzle by tries and hints', () => {
  assert.equal(gradeMatch({ won: false, moves: 5, target: 9 }), 'fail');
  assert.equal(gradeMatch({ won: true, moves: 9, target: 9 }), 'perfect');
  assert.equal(gradeMatch({ won: true, moves: 12, target: 9 }), 'good');
  assert.equal(gradeMatch({ won: true, moves: 13, target: 9 }), 'ok');
  assert.equal(gradeMatch({ won: true, moves: 5, target: 9, hint: 1 }), 'ok');
  const W = (moves, target = 10, hint = 0) => ({ won: true, lost: false, moves, target, hint }), L = { won: false, lost: true, moves: 9, target: 10, hint: 0 }, D = { won: false, lost: false, moves: 21, target: 10, hint: 0 };
  assert.equal(gradeBoss([W(8), W(10)]), 'perfect');
  assert.equal(gradeBoss([W(8), W(11)]), 'good');
  assert.equal(gradeBoss([W(8), L, W(7)]), 'ok');
  assert.equal(gradeBoss([L, W(8), L]), 'fail');
  assert.equal(gradeBoss([W(8), D, D]), 'ok', 'three games, more wins than losses');
  assert.equal(gradeBoss([W(8, 10, 1), W(9)]), 'ok');
  assert.ok(bossOver([W(1), W(1)]) && bossOver([L, L]) && bossOver([W(1), L, D]) && !bossOver([W(1), L]));
  assert.equal(gradePuzzle({ solved: true, tries: 1, hint: 0 }), 'perfect');
  assert.equal(gradePuzzle({ solved: true, tries: 2, hint: 0 }), 'good');
  assert.equal(gradePuzzle({ solved: true, tries: 1, hint: 1 }), 'ok');
  assert.equal(gradePuzzle({ solved: false }), null);
  assert.equal(scoreOf({ kind: 'match' }, { stats: { moves: 9 } }), 91);
});

// ── the stations
test('the 60 stations: odd = a match, even = a puzzle; bosses at 11, 23, 35, 47, 59; PopOut where §2.3 puts it; who starts', () => {
  assert.equal(STATIONS.length, 60);
  for (const S of STATIONS) assert.equal(S.kind, S.n % 2 ? 'match' : 'puzzle');
  assert.deepEqual(STATIONS.filter((S) => S.boss).map((S) => S.n), BOSSES);
  assert.deepEqual(BOSSES, [11, 23, 35, 47, 59]);
  assert.deepEqual(STATIONS.filter((S) => S.pop).map((S) => S.n).filter((n) => n <= 40), [25, 29, 33, 37]);
  const late = STATIONS.filter((S) => S.kind === 'match' && S.n > 40).map((S) => !!S.pop);
  assert.ok(late.every((p, i) => i === 0 || p !== late[i - 1]), 'regular and PopOut alternate in 41–60');
  assert.ok(STATIONS.filter((S) => S.n <= 20 && S.kind === 'match').every((S) => S.first === 'child'));
  assert.deepEqual([21, 23, 25, 27].map(starterOf), ['builder', 'child', 'builder', 'child']);
  for (const S of STATIONS.filter((x) => x.kind === 'match')) {
    assert.ok(S.grade >= 1 && S.grade <= 10);
    assert.equal(S.pref.length, 7); assert.deepEqual(S.pref.slice().sort(), [0, 1, 2, 3, 4, 5, 6]);
    const t = targetOf(S, S.first); assert.ok(Number.isInteger(t) && t >= 4 && t <= 25, `station ${S.n} target ${t}`);
    if (S.boss) assert.ok(targetOf(S, 'child') > 0 && targetOf(S, 'builder') > 0);
    // a grade outside the §2.3 range is recorded in CAL (flag)
    const [lo, hi] = gradeRange(S.n);
    if (S.grade < lo || S.grade > hi) assert.ok(CAL[S.n] && CAL[S.n].flag, `station ${S.n}: grade ${S.grade} outside ${lo}–${hi} without a flag`);
  }
  assert.ok(Object.keys(CAL).length >= 30, 'the calibration ran (CAL has every match station)');
  assert.deepEqual(featuresOf(STATIONS[0]), ['help']); assert.ok(featuresOf(STATIONS[31]).includes('corner')); assert.ok(featuresOf(STATIONS[41]).includes('rock'));
  assert.match(goalsOf(STATIONS[2]).perfect, /\d+ מהלכים שלך/);
  assert.equal(TABLE.length, 60);
});
test('a match is deterministic (the bot against the builder: the same line twice) and the target is the strong bot\'s moves + 2', () => {
  const S = STATIONS[2];
  const a = playMatch({ grade: S.grade, pref: S.pref, pop: S.pop, depth: DEPTH.strong, starter: S.first, opening: null });
  const b = playMatch({ grade: S.grade, pref: S.pref, pop: S.pop, depth: DEPTH.strong, starter: S.first, opening: null });
  assert.deepEqual(a, b);
  assert.equal(a.winner, 'child');
  assert.equal(S.target[S.first === 'child' ? 0 : 1], a.childMoves + 2);
  assert.equal(botMove(E.Pos.from(RL.emptyBoard(), 0, false), 6), botMove(E.Pos.from(RL.emptyBoard(), 0, false), 6));
});

// ── the contract
test('the contract: id, title, kind; levels with locks, goals, free (after 60) and duel; run never throws; quit = no result', async () => {
  assert.equal(ARBA.id, 'arba'); assert.equal(ARBA.title, 'ארבע בנדבך'); assert.equal(ARBA.kind, 'levels');
  const ls = ARBA.levels({ best: { 1: 'ok', 2: 'fail' } });
  assert.equal(ls.length, 62);
  assert.deepEqual(ls.slice(0, 4).map((l) => l.locked), [false, false, true, true]);
  assert.equal(ls[60].id, 'free'); assert.equal(ls[60].locked, true); assert.equal(ls[61].id, 'duel'); assert.equal(ls[61].locked, false);
  assert.equal(ARBA.levels({ best: { 60: 'good' } })[60].locked, false);
  assert.ok(ls.slice(0, 60).every((l) => l.goals && l.goals.ok && l.goals.good && l.goals.perfect && typeof l.title === 'string'));
  for (const ctx of [{}, { root: null, level: 1 }, { root: {}, level: 99 }, { root: { replaceChildren() {} }, level: 3 }, { root: { replaceChildren() {} }, level: 'duel' }, { root: { replaceChildren() {} }, level: 'free' }, { root: { replaceChildren() {} }, level: 'zzz' }]) {
    const r = await ARBA.run(ctx);
    assert.equal(r.quit, true); assert.equal(r.grade, null); assert.equal(r.done, true); assert.equal(r.score, 0);
    assert.ok(r.state && typeof r.state === 'object');
  }
  assert.equal(typeof ARBA.card({}).destroy, 'function');
});

// ── the copy from four.js, chance, the name
test('copied from four.js (not imported): the stones and the five facts; four.js itself is untouched by arba', () => {
  const four = readFileSync(new URL('../src/games/four.js', import.meta.url), 'utf8');
  for (const f of FACTS) assert.ok(four.includes(f.he) && four.includes(f.ref), f.id);
  assert.equal(FACTS.length, 5);
  for (const s of STONE) assert.ok(four.includes(s.hi) && four.includes(s.edge));
  const dir = new URL('../src/game/ulam/arba/', import.meta.url);
  for (const f of readdirSync(dir)) { const src = readFileSync(new URL(f, dir), 'utf8'); assert.ok(!/from ['"][./]*\/?games\/four/.test(src), `${f} imports four.js`); }
});
test('no Math.random anywhere in arba/ and the tools; no divine name in any text', () => {
  const dir = new URL('../src/game/ulam/arba/', import.meta.url);
  const files = readdirSync(dir).map((f) => readFileSync(new URL(f, dir), 'utf8'));
  files.push(readFileSync(new URL('../tools/p153-arba-solve.mjs', import.meta.url), 'utf8'), readFileSync(new URL('../tools/p153-arba-calib.mjs', import.meta.url), 'utf8'));
  for (const src of files) {
    assert.ok(!/Math\.random\s*\(/.test(src), 'Math.random');
    assert.ok(!/יהוה|יקוק|אלהים|אלוהים|אדני|אדוני|(^|[\s"'״(])ה['׳](?=[\s,.)]|$)/m.test(src), 'a divine name');
  }
});
