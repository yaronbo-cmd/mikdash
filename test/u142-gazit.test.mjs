// ── u142 ── the pure model of "נדבכי גזית" (spec v4 §4): shapes, the fair tray, clears, goals, grades, the 30 levels.
import test from 'node:test';
import assert from 'node:assert/strict';
import { SHAPES, BY_ID, rotate } from '../src/game/ulam/gazit/shapes.js';
import { makeGame, dealTray, rawTray, shapeWeights, levelGrade, endlessGrade, endlessTarget, endlessBars, N, EMPTY, ROCK, CRACKED, LOG, MARKED } from '../src/game/ulam/gazit/model.js';
import { LEVELS, CAL, baseRow, goalsOf } from '../src/game/ulam/gazit/levels.js';
import { botRun, calibrate } from '../src/game/ulam/gazit/bot.js';
import { GAZIT } from '../src/game/ulam/gazit/index.js';

const key = (cells) => cells.map(([r, c]) => r + ':' + c).join(' ');
const full = (except = []) => { const s = new Set(except.map(([r, c]) => r * N + c)), a = []; for (let i = 0; i < 64; i++) if (!s.has(i)) a.push([(i / N) | 0, i % N]); return a; };

test('the library: exactly 37 shapes, all different, in the table order, by the rotation rule', () => {
  assert.equal(SHAPES.length, 37);
  assert.equal(new Set(SHAPES.map((s) => key(s.cells))).size, 37);
  const per = {}; for (const s of SHAPES) per[s.key] = (per[s.key] || 0) + 1;
  assert.deepEqual(per, { D1: 1, I2: 2, I3: 2, I4: 2, I5: 2, O2: 1, O3: 1, R23: 2, L3: 4, L4: 4, J4: 4, V5: 4, T4: 4, S4: 2, Z4: 2 });
  assert.deepEqual(SHAPES.map((s) => s.key).filter((k, i, a) => a.indexOf(k) === i), ['D1', 'I2', 'I3', 'I4', 'I5', 'O2', 'O3', 'R23', 'L3', 'L4', 'J4', 'V5', 'T4', 'S4', 'Z4']);
  for (const s of SHAPES) if (s.turn > 0) assert.equal(key(s.cells), key(rotate(BY_ID[`${s.key}.${s.turn - 1}`].cells)), s.id);
  assert.equal(key(BY_ID['I3.1'].cells), '0:0 1:0 2:0');
  assert.equal(key(BY_ID['L3.1'].cells), '0:0 0:1 1:0');   // (0,0)(1,0)(1,1) turned clockwise
  // a full turn comes back, and a shape with fewer orientations is symmetric under the next turn
  for (const s of SHAPES) { let c = s.cells; for (let t = 0; t < 4; t++) c = rotate(c); assert.equal(key(c), key(s.cells)); }
  assert.equal(key(rotate(BY_ID['S4.1'].cells)), key(BY_ID['S4.0'].cells));
  assert.equal(key(rotate(BY_ID['O3.0'].cells)), key(BY_ID['O3.0'].cells));
});

test('the fair tray is deterministic: the same seed and the same moves give the same game', () => {
  for (const L of [LEVELS[0], LEVELS[12], LEVELS[27]]) {
    const run = botRun(L, 7);
    assert.ok(run.moves.length > 2);
    const a = makeGame(L), b = makeGame(L);
    for (const [slot, r, c] of run.moves) {
      assert.deepEqual(a.tray, b.tray);
      const ea = a.place(slot, r, c), eb = b.place(slot, r, c);
      assert.ok(ea && eb); assert.deepEqual(ea, eb);
    }
    assert.deepEqual(a.state(), b.state()); assert.equal(a.status, run.won ? 'won' : a.status);
    // and the same bot seed replays the same run
    assert.deepEqual(botRun(L, 7).moves, run.moves);
  }
  // a tray depends only on (seed, k, board): two boards that are equal give the same tray
  const w = shapeWeights(LEVELS[0].weights), cells = new Int8Array(64);
  assert.deepEqual(dealTray(99, 5, cells, w), dealTray(99, 5, cells.slice(), w));
  assert.notDeepEqual([0, 1, 2, 3, 4, 5].map((k) => rawTray(99, k, w)).join('|'), [0, 1, 2, 3, 4, 5].map((k) => rawTray(100, k, w)).join('|'));
});

test('the replacement rule: none fits → the third becomes the biggest that fits; ties → the first in library order', () => {
  const w = shapeWeights({ O3: 1 });   // every pick is the 3×3
  const cells = new Int8Array(64).fill(1);
  for (let c = 0; c < 8; c++) cells[c] = 0;   // only row 0 is empty
  let d = dealTray(5, 0, cells, w);
  assert.equal(d.replaced, true);
  assert.deepEqual(d.tray.slice(0, 2).map((i) => SHAPES[i].id), ['O3.0', 'O3.0']);
  assert.equal(SHAPES[d.tray[2]].id, 'I5.0');   // 5 cells; I5.0 before the other 5s
  // a tie of three 5-cell shapes (I5.0, I5.1 and a turn of V5): the first in the library wins
  cells.fill(1); for (let k = 0; k < 5; k++) { cells[k] = 0; cells[k * N] = 0; }
  d = dealTray(5, 0, cells, w);
  assert.equal(SHAPES[d.tray[2]].id, 'I5.0');
  assert.ok(SHAPES.some((s) => s.key === 'V5' && s.cells.every(([r, c]) => !cells[r * N + c])));
  // a 3×3 hole: O3 fits, no replacement
  cells.fill(1); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells[r * N + c] = 0;
  d = dealTray(5, 0, cells, w); assert.equal(d.replaced, false);
  // something fits already → no replacement even if the others do not
  const w2 = shapeWeights({ O3: 1, D1: 1 });
  cells.fill(1); cells[63] = 0;
  for (let k = 0; k < 50; k++) {
    const t = rawTray(5, k, w2), dd = dealTray(5, k, cells, w2);
    if (t.includes(0)) assert.deepEqual(dd.tray, t);
    else assert.equal(SHAPES[dd.tray[2]].id, 'D1.0');
  }
});

test('a full board ends the game: nothing of the 37 fits, no replacement', () => {
  const cells = new Int8Array(64).fill(1);
  const d = dealTray(1, 0, cells, shapeWeights({ D1: 1 }));
  assert.equal(d.replaced, false);
  const g = makeGame({ seed: 3, pre: full(), weights: { D1: 1 }, goal: { lines: 1 }, T: 5 });
  assert.equal(g.status, 'stuck'); assert.equal(g.grade(), 'fail');
  // stuck after a drop: 16 single holes, two in every row and column, none touching → no I2 fits; the tray of I2s gets a D1
  // as its third (the replacement rule); once the D1 is down nothing on the tray fits → the game ends
  const holes = []; for (let r = 0; r < 8; r++) holes.push([r, r], [r, (r + 4) % 8]);
  const g2 = makeGame({ seed: 3, pre: full(holes), weights: { I2: 1 }, goal: { lines: 9 }, T: 5 });
  assert.equal(g2.status, 'play');
  assert.deepEqual(g2.tray.map((i) => SHAPES[i].key), ['I2', 'I2', 'D1']);
  const ev = g2.place(2, 0, 0);
  assert.equal(ev.lines, 0); assert.equal(ev.stuck, true); assert.equal(g2.status, 'stuck'); assert.equal(g2.grade(), 'fail');
  // the same in endless: stuck ends it, graded on courses
  const g3 = makeGame({ endless: true, seed: 3, pre: full(holes), weights: { I2: 1 }, target: 15 });
  g3.place(2, 0, 0); assert.equal(g3.status, 'stuck'); assert.equal(g3.grade(), 'fail');
});

// helpers for the goal tests: a game of single stones (D1) placed one by one
function d1(def) { return makeGame({ seed: 11, weights: { D1: 1 }, T: 99, ...def }); }
function put(g, r, c) { const s = g.used.findIndex((u) => !u); const ev = g.place(s, r, c); assert.ok(ev, `place ${r},${c}`); return ev; }
const row = (g, r, cols = [0, 1, 2, 3, 4, 5, 6, 7]) => { let ev; for (const c of cols) ev = put(g, r, c); return ev; };

test('group 1 (levels 1–5): N courses', () => {
  const g = d1({ goal: { lines: 2 } });
  let ev = row(g, 0); assert.equal(ev.lines, 1); assert.equal(g.status, 'play');
  assert.equal(g.kindAt(0, 0), EMPTY);
  assert.equal(ev.clean, true);   // the first course left the board empty: a clean yard
  put(g, 3, 3);
  ev = row(g, 5); assert.equal(ev.won, true); assert.equal(g.status, 'won'); assert.equal(ev.clean, false);
  assert.equal(g.stones, 17); assert.equal(g.grade(), 'perfect');   // within T, and the clean yard counts
  const h = d1({ goal: { lines: 1 } }); put(h, 3, 3); row(h, 5);
  assert.equal(h.status, 'won'); assert.equal(h.grade(), 'good');   // within T, no combo, no clean yard
  const k = d1({ goal: { lines: 1 }, T: 5 }); put(k, 3, 3); row(k, 5);
  assert.equal(k.grade(), 'ok');   // 9 stones > T = 5
});

test('group 2 (levels 6–10): the marked stones', () => {
  const g = d1({ pre: [[2, 0], [2, 7]], goal: { marked: true } });
  assert.equal(g.kindAt(2, 0), MARKED); assert.equal(g.left().marked, 2);
  row(g, 0); assert.equal(g.status, 'play');
  const ev = row(g, 2, [1, 2, 3, 4, 5, 6]); assert.equal(ev.marked, 2); assert.equal(g.status, 'won');
});

test('group 3 (levels 11–15): a rock takes two clears; a row and a column through it in one move are two', () => {
  const g = d1({ rocks: [[0, 0]], goal: { rocks: true } });
  row(g, 0, [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(g.kindAt(0, 0), CRACKED); assert.equal(g.status, 'play');
  row(g, 0, [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(g.kindAt(0, 0), EMPTY); assert.equal(g.status, 'won');
  const h = d1({ rocks: [[3, 3]], goal: { rocks: true } });
  for (let c = 0; c < 8; c++) if (c !== 3 && c !== 4) put(h, 3, c);
  for (let r = 0; r < 8; r++) if (r !== 3) put(h, r, 4);
  for (let r = 0; r < 8; r++) if (r !== 3) put(h, r, 3);   // column 3 complete (rock + 7): clears once → cracked
  assert.equal(h.kindAt(3, 3), CRACKED);
  const ev = put(h, 3, 4);   // row 3 and column 4 at once (only row 3 crosses the rock)
  assert.equal(ev.lines, 2); assert.equal(h.status, 'won');
});

test('group 4 (levels 16–20): a cedar log leaves only when its own row clears', () => {
  const g = d1({ logs: [[0, 0]], goal: { logs: true } });
  assert.equal(g.kindAt(0, 1), LOG);
  for (let r = 1; r < 8; r++) put(g, r, 1);   // column 1 complete through the log: clears, the log stays
  assert.equal(g.kindAt(0, 1), LOG); assert.equal(g.kindAt(5, 1), EMPTY); assert.equal(g.status, 'play');
  const ev = row(g, 0, [3, 4, 5, 6, 7]);
  assert.deepEqual(ev.logsOut, [0]); assert.equal(g.kindAt(0, 0), EMPTY); assert.equal(g.kindAt(0, 2), EMPTY); assert.equal(g.status, 'won');
});

test('group 5 (levels 21–25): N courses, K of them in combos', () => {
  const g = d1({ goal: { lines: 2, combo: 2 } });
  row(g, 7); row(g, 6);
  assert.equal(g.lines, 2); assert.equal(g.status, 'play');   // two courses, none in a combo
  for (let c = 1; c < 8; c++) put(g, 0, c);
  for (let r = 1; r < 8; r++) put(g, r, 0);
  const ev = put(g, 0, 0);
  assert.equal(ev.combo, 2); assert.equal(g.status, 'won');
  const st = g.state(); assert.equal(st.comboLines, 2); assert.equal(st.combos, 1);
  assert.equal(g.grade(), 'perfect');   // 31 stones within T = 99, and a combo
});

test('group 6 (levels 26–30): rocks and logs together; the clean yard', () => {
  const g = d1({ rocks: [[1, 0]], logs: [[0, 0]], goal: { rocks: true, logs: true } });
  row(g, 0, [3, 4, 5, 6, 7]); assert.equal(g.left().logs, 0); assert.equal(g.status, 'play');
  row(g, 1, [1, 2, 3, 4, 5, 6, 7]); assert.equal(g.kindAt(1, 0), CRACKED);
  const ev = row(g, 1, [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(g.status, 'won'); assert.equal(ev.clean, true);
  assert.equal(g.grade(), 'perfect');   // a clean yard counts as the combo of "perfect"
  assert.equal(g.state().cleans, 1);
});

test('the grades: ok / good / perfect with the budget T; endless 60% / 100% / 130%', () => {
  assert.equal(levelGrade({ won: false, stones: 3, T: 10, combos: 2, cleans: 0 }), 'fail');
  assert.equal(levelGrade({ won: true, stones: 11, T: 10, combos: 2, cleans: 1 }), 'ok');
  assert.equal(levelGrade({ won: true, stones: 10, T: 10, combos: 0, cleans: 0 }), 'good');
  assert.equal(levelGrade({ won: true, stones: 10, T: 10, combos: 1, cleans: 0 }), 'perfect');
  assert.equal(levelGrade({ won: true, stones: 4, T: 10, combos: 0, cleans: 1 }), 'perfect');
  assert.deepEqual([0, 1, 2, 3, 4].map(endlessTarget), [15, 25, 35, 45, 60]);
  assert.deepEqual(['bronze', 'silver', 'gold', 'diamond', 'master', 'זהב', undefined].map(endlessTarget), [15, 25, 35, 45, 60, 35, 15]);
  assert.deepEqual(endlessBars(25), { ok: 15, good: 25, perfect: 33 });
  assert.deepEqual(endlessBars(15), { ok: 9, good: 15, perfect: 20 });
  assert.equal(endlessGrade(14, 25), 'fail'); assert.equal(endlessGrade(15, 25), 'ok');
  assert.equal(endlessGrade(25, 25), 'good'); assert.equal(endlessGrade(32, 25), 'good'); assert.equal(endlessGrade(33, 25), 'perfect');
  assert.equal(endlessGrade(78, 60), 'perfect'); assert.equal(endlessGrade(77, 60), 'good');
  // an endless game ends only when stuck, and is graded on its courses
  const g = makeGame({ endless: true, seed: 20261130, target: 15 });
  assert.equal(g.status, 'play'); assert.equal(g.grade(), 'fail');
});

test('the 30 levels: the spec\'s goals, symmetric layouts, nothing overlaps, no course full at the start', () => {
  assert.equal(LEVELS.length, 30);
  const lines = [3, 4, 5, 6, 8], marked = [4, 6, 8, 10, 12], rocks = [2, 3, 4, 5, 6], logs = [1, 2, 2, 3, 3];
  const big = [10, 12, 14, 16, 18], K = [2, 2, 3, 3, 4], rk6 = [3, 4, 5, 6, 6], lg6 = [1, 2, 2, 3, 3];
  LEVELS.forEach((L, i) => {
    const j = i % 5, grp = Math.floor(i / 5);
    const want = [{ lines: lines[j] }, { marked: true }, { rocks: true }, { logs: true }, { lines: big[j], combo: K[j] }, { rocks: true, logs: true }][grp];
    // ── u142 integ ── levels 16, 17 and 19 also ask for courses (the logs alone gave T 10 / 5 / 7: half a minute; the lead's call)
    if (i + 1 === 16) want.lines = 4; if (i + 1 === 17 || i + 1 === 19) want.lines = 5;
    assert.deepEqual(L.goal, want, `level ${i + 1} goal`);
    if (grp === 1) assert.equal(L.pre.length, marked[j]);
    if (grp === 2) assert.equal(L.rocks.length, rocks[j]);
    if (grp === 3) assert.equal(L.logs.length, logs[j]);
    if (grp === 5) { assert.equal(L.rocks.length, rk6[j]); assert.equal(L.logs.length, lg6[j]); }
    if (grp === 0) assert.equal(L.pre.length + L.rocks.length + L.logs.length, 0);
    if (grp !== 2 && grp !== 5) assert.equal(L.rocks.length, 0);
    if (grp !== 3 && grp !== 5) assert.equal(L.logs.length, 0);
    assert.equal(L.showNext, grp === 4);
    const occ = new Set();
    const add = (r, c) => { assert.ok(r >= 0 && r < 8 && c >= 0 && c < 8); assert.ok(!occ.has(r * 8 + c), `level ${i + 1} overlap ${r},${c}`); occ.add(r * 8 + c); };
    for (const [r, c] of [...L.pre, ...L.rocks]) add(r, c);
    for (const [r, c] of L.logs) for (let d = 0; d < 3; d++) add(r, c + d);
    for (const x of occ) assert.ok(occ.has(((x / 8) | 0) * 8 + 7 - (x % 8)), `level ${i + 1} not symmetric at ${x}`);
    for (let r = 0; r < 8; r++) assert.ok([0, 1, 2, 3, 4, 5, 6, 7].some((c) => !occ.has(r * 8 + c)), `level ${i + 1} row ${r} full`);
    for (let c = 0; c < 8; c++) assert.ok([0, 1, 2, 3, 4, 5, 6, 7].some((r) => !occ.has(r * 8 + c)), `level ${i + 1} col ${c} full`);
    assert.ok(Number.isInteger(L.T) && L.T > 0);
    const gt = goalsOf(L); assert.ok(gt.ok && gt.good.includes(String(L.T)) && gt.perfect.includes('קומבו'));
  });
});

test('every level is solvable by the bot, and its stored seed and T are the calibration\'s', () => {
  assert.equal(CAL.length, 30);
  for (let i = 0; i < 30; i++) {
    const c = calibrate(baseRow(i));
    assert.ok(c, `level ${i + 1}: the bot cannot win 40%`);
    assert.equal(LEVELS[i].seed, c.seed, `level ${i + 1} seed`);
    assert.equal(LEVELS[i].T, c.T, `level ${i + 1} T`);
    assert.ok(c.rate >= 0.4);
  }
});

test('── u142 integ ── every one of the 30 levels has its own seed (no two share trays); levels 16–20 last at least 12 stones', () => {
  const seeds = LEVELS.map((L) => L.seed);
  assert.equal(new Set(seeds).size, 30, `shared seeds: ${seeds.filter((s, i) => seeds.indexOf(s) !== i).join(', ')}`);
  for (let i = 15; i < 20; i++) assert.ok(LEVELS[i].T >= 12, `level ${i + 1}: T ${LEVELS[i].T}`);
});

test('the contract: GAZIT.levels() is the 30 levels plus endless', () => {
  assert.equal(GAZIT.id, 'gazit'); assert.equal(GAZIT.kind, 'levels');
  const ls = GAZIT.levels({ best: {} });
  assert.equal(ls.length, 31); assert.equal(ls[30].id, 'endless');
  assert.deepEqual(ls.slice(0, 30).map((l) => l.id), Array.from({ length: 30 }, (_, i) => i + 1));
  assert.equal(ls[0].locked, false); assert.equal(ls[1].locked, true);
  assert.equal(GAZIT.levels({ best: { 1: 'ok' } })[1].locked, false);
  for (const l of ls) assert.ok(l.title && l.goals.ok && l.goals.good && l.goals.perfect);
  assert.equal(typeof GAZIT.run, 'function'); assert.equal(typeof GAZIT.card, 'function');
});
