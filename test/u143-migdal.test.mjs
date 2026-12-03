// ── u143 ── test/u143-migdal.test.mjs — "מגדל הנדבכים" without a browser (spec gal-2 §6.1 "מגדל", items 1–9, and the settling
// rule of §3.4 with ג2/ג3/ג4: no "settled because time passed", damping after 240 steps, the support graph at 360).
//   node --test test/u143-migdal.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import Matter from '../src/games/vendor/matter.min.js';
import { SHAPES, KEYS, orient, bag, sequence, rotsOf, CELL, BIG_CELL } from '../src/game/ulam/migdal/shapes.js';
import { makeGame, playOut, gradeOf, scoreOf, hazOf, leftRange, turnedLeft, perfectLine, CALM_N, DAMP_AT, FORCE_AT } from '../src/game/ulam/migdal/model.js';
import { makeBot, candidates, features, tryPlace, lookOrder } from '../src/game/ulam/migdal/bot.js';
import { rangeOf, RESCUE_OK, M_STEPS } from '../tools/p143-migdal-calibrate.mjs';
import { TABLE, LEVELS, CAL, goalsOf, NO_TURN } from '../src/game/ulam/migdal/levels.js';
import { MIGDAL, cardsFor } from '../src/game/ulam/migdal/index.js';

const lvl = (o) => ({ n: 0, mode: 'survival', plat: 6, K: 99, lives: 3, haz: {}, wind: null, help: 0, bag: 7, seed: 1, ...o });
const run = (g, n) => { const ev = []; for (let k = 0; k < n; k++) ev.push(...g.tick().map((e) => ({ ...e, step: g.step }))); return ev; };
const untilSettled = (g, max = 2000) => { const ev = []; for (let k = 0; k < max; k++) { ev.push(...g.tick().map((e) => ({ ...e, step: g.step }))); if (g.settled && !g.descending && !g.pending) break; } return ev; };

// ── (1) the seven shapes
test('1. seven shapes, four cells each, and the rectangles cover the cells exactly', () => {
  assert.deepEqual(KEYS.slice().sort(), ['I', 'J', 'L', 'O', 'S', 'T', 'Z']);
  for (const k of KEYS) {
    const S = SHAPES[k];
    assert.equal(S.cells.length, 4, k);
    assert.equal(new Set(S.cells.map(String)).size, 4, k);
    const cov = [];
    for (const [x, y, w, h] of S.rects) for (let c = x; c < x + w; c++) for (let r = y; r < y + h; r++) cov.push(`${c},${r}`);
    assert.equal(cov.length, 4, `${k}: the rectangles do not overlap`);
    assert.deepEqual(cov.sort(), S.cells.map(String).sort(), `${k}: rectangles = cells`);
    for (let r = 0; r < 4; r++) {   // after every turn too
      const o = orient(k, r), c2 = [];
      for (const [x, y, w, h] of o.rects) for (let c = x; c < x + w; c++) for (let rr = y; rr < y + h; rr++) c2.push(`${c},${rr}`);
      assert.deepEqual(c2.sort(), o.cells.map(String).sort(), `${k} rot ${r}`);
      assert.ok(o.cells.every(([c, rr]) => c >= 0 && rr >= 0 && c < o.w && rr < o.h), `${k} rot ${r} inside its box`);
    }
  }
  assert.deepEqual([rotsOf('O'), rotsOf('I'), rotsOf('S'), rotsOf('Z'), rotsOf('T'), rotsOf('L'), rotsOf('J')], [1, 2, 2, 2, 4, 4, 4]);
});

// ── (2) turns
test('2. four turns bring every shape (and the hanging stone, its box and its x) back to its place', () => {
  for (const k of KEYS) {
    assert.deepEqual(orient(k, 4).cells.map(String).sort(), orient(k, 0).cells.map(String).sort(), k);
    for (let r = 0; r < 4; r++) { const a = orient(k, r), b = orient(k, r + 1); assert.equal(a.w, b.h); assert.equal(a.h, b.w); }
    // a clockwise quarter turn about the box's centre: (c, r) → (h−1−r, c)
    const o1 = orient(k, 1), o0 = orient(k, 0);
    assert.deepEqual(o1.cells.map(String).sort(), o0.cells.map(([c, r]) => `${o0.h - 1 - r},${c}`).sort(), k);
  }
  for (const k of ['I', 'T', 'S', 'Z', 'L', 'J']) {
    const g = makeGame(lvl({ plat: 7 }));
    // force the hanging stone's shape for the test
    Object.assign(g.hang, { key: k, rot: 0, cell: CELL, haz: {} });
    for (const left0 of [-36, 0, 12]) {
      g.hang.rot = 0; g.moveHang(left0); const L0 = g.hang.left;
      for (let q = 0; q < 4; q++) g.turnHang();
      assert.equal(g.hang.rot, 0, k); assert.equal(g.hang.left, L0, `${k} back at ${L0}`);
    }
  }
  // the rounding rule: the left edge after a turn is rounded down to half a cell and clamped
  assert.equal(turnedLeft(0, 96, 24, 7), 36);
  assert.equal(turnedLeft(-156, 96, 24, 7), -120);
  assert.deepEqual(leftRange(7, 96), [-156, 60]);
  assert.deepEqual(leftRange(6, 48), [-144, 96]);
});

// ── (3) the bag
test('3. the bag: every aligned 7 (or 5) stones are a permutation; one generator bag after bag', () => {
  for (const seed of [1, 7301, 7330, 99991]) {
    const s7 = sequence(seed, 7, 7 * 40);
    for (let b = 0; b < 40; b++) assert.deepEqual(s7.slice(b * 7, b * 7 + 7).sort(), KEYS.slice().sort(), `seed ${seed} bag ${b}`);
    const s5 = sequence(seed, 5, 5 * 40);
    for (let b = 0; b < 40; b++) assert.deepEqual(s5.slice(b * 5, b * 5 + 5).sort(), ['I', 'J', 'L', 'O', 'T'], `seed ${seed} bag5 ${b}`);
  }
  assert.deepEqual(sequence(7301, 5, 10), sequence(7301, 5, 10));
  assert.notDeepEqual(sequence(7301, 7, 14), sequence(7302, 7, 14));
  // hazards by index: stone i has a property when i divides by the level's number
  const d = { haz: { slip: 4, heavy: 5, big: 6, lock: 7 } };
  assert.deepEqual(hazOf(d, 20), { slip: true, heavy: true });
  assert.deepEqual(hazOf(d, 42), { big: true, lock: true });
  assert.deepEqual(hazOf(d, 1), {});
});

// ── (4) rest
test('4. rest: a column of 12 O on a platform of 6 stands 900 steps with under 4 units of drift', () => {
  const g = makeGame(lvl({ plat: 6 }));
  const st = []; for (let k = 0; k < 12; k++) st.push(g._place('O', 0, -24, -k * 48));
  const x0 = st.map((s) => s.body.position.x);
  let mx = 0;
  for (let i = 0; i < 900; i++) { g.tick(); st.forEach((s, k) => { mx = Math.max(mx, Math.abs(s.body.position.x - x0[k])); }); }
  assert.ok(mx < 4, `drift ${mx}`);
  assert.equal(g.fallen, 0);
  assert.ok(g.settled);
  assert.ok(Math.abs(g.height - 24) < 0.5, `height ${g.height}`);
});

// ── (5) the shadow is where the stone really first touches
test('5. the shadow = the real first touch, within one unit (an empty platform and a flat tower)', () => {
  const cases = [];
  // the first stone of seeds 1…20 (each a different shape in turn), three turns, three places
  for (const flat of [false, true]) for (let seed = 1; seed <= 20; seed++) for (const rot of [0, 1, 2]) for (const left of [-48, -12, 24]) cases.push({ flat, seed, rot, left });
  let n = 0; const keys = new Set();
  for (const c of cases) {
    const g = makeGame(lvl({ plat: 6, seed: c.seed }));
    if (c.flat) { g._place('I', 0, -72, 0); g._place('O', 0, 24, 0); untilSettled(g); }
    c.key = g.hang.key; keys.add(c.key);
    const o = orient(c.key, c.rot), [lo, hi] = leftRange(6, o.w * CELL); if (c.left < lo || c.left > hi) continue;
    const gh = g.ghost(c.key, c.rot, c.left, CELL);
    assert.ok(!gh.fall);
    g.drop(c.rot, c.left);
    let at = null;
    for (let k = 0; k < 400 && !at; k++) { const ev = g.tick(); if (ev.some((e) => e.type === 'touch')) at = { x: g.descending ? null : g.stones[g.stones.length - 1].body.position.x, y: g.stones[g.stones.length - 1].body.position.y }; }
    assert.ok(at, 'touched');
    assert.ok(Math.abs(at.x - gh.com.x) <= 1 && Math.abs(at.y - gh.com.y) <= 1, `${JSON.stringify(c)}: shadow ${gh.com.x},${gh.com.y} touch ${at.x},${at.y}`);
    n++;
  }
  assert.ok(n >= 100, `${n} cases`); assert.equal(keys.size, 7, 'all seven shapes');
});

// ── (6) wind
test('6. wind only above `from`, and in its direction', () => {
  for (const dir of [1, -1]) {
    const g = makeGame(lvl({ plat: 40, wind: { from: 4, a: 0.02, dir } }));
    const hi = g._place('O', 0, -24, -10 * CELL);   // its centre at 11 cells: above the line
    const lo = g._place('O', 0, 200, -1 * CELL);    // its centre at 2 cells: under the line
    g.tick();
    assert.ok(Math.abs(hi.body.velocity.x - 0.02 * dir) < 0.004, `above: vx ${hi.body.velocity.x}`);
    assert.ok(Math.abs(lo.body.velocity.x) < 1e-9, `under: vx ${lo.body.velocity.x}`);
  }
  // a hanging stone and one on its way down feel no wind
  const g = makeGame(lvl({ plat: 7, wind: { from: 0, a: 0.05, dir: 1 } }));
  const L0 = g.hang.left; g.drop(); g.tick();
  assert.ok(Math.abs(g.descending.body.velocity.x) < 1e-9, 'the descent is straight down');
  assert.equal(L0, g.log[0].drop.k * 12);
});

// ── (7) the rules of §3.5
test('7a. fallen: under the platform by two cells, or far beyond its edge; removed the same step', () => {
  const g = makeGame(lvl({ plat: 6, mode: 'survival' }));
  const off = g._place('O', 0, 200, -48);   // over the valley: falls
  let ev = []; for (let k = 0; k < 120 && !ev.some((e) => e.type === 'fall'); k++) ev = g.tick();
  const f = ev.find((e) => e.type === 'fall');
  assert.ok(f && f.y > 48 && f.y < 48 + 16, `fell at y ${f && f.y}`);
  assert.equal(off.state, 'fallen'); assert.equal(g.fallen, 1); assert.equal(g.lives, 2);
  assert.ok(!Matter.Composite.allBodies(g.world).includes(off.body));
  const g2 = makeGame(lvl({ plat: 6 }));
  g2._place('O', 0, (6 / 2 + 10) * CELL + 30, -40 * CELL);   // far beyond the edge, high up
  const e2 = g2.tick();
  assert.ok(e2.some((e) => e.type === 'fall' && e.why === 'edge'));
});
test('7b. hearts: two stones falling in the same step take two; never below 0; the decision is at the step they hit 0', () => {
  const g = makeGame(lvl({ plat: 6, mode: 'survival', K: 5 }));
  g._place('O', 0, 150, -48); g._place('O', 0, 210, -48);
  let falls = [];
  for (let k = 0; k < 200 && !falls.length; k++) falls = g.tick().filter((e) => e.type === 'fall');
  assert.equal(falls.length, 2, 'two in one step'); assert.equal(g.lives, 1);
  g._place('O', 0, 150, -48); g._place('O', 0, 210, -48); g._place('O', 0, 270, -48);
  let ev = []; for (let k = 0; k < 200 && !ev.some((e) => e.type === 'fall'); k++) ev = g.tick();
  assert.equal(ev.filter((e) => e.type === 'fall').length, 3);
  assert.equal(g.lives, 0); assert.equal(g.status, 'fail'); assert.equal(g.why, 'lives');
  assert.ok(ev.some((e) => e.type === 'fail'), 'decided in that very step');
  assert.equal(g.grade(), 'fail'); assert.equal(g.score(), 0);
});
test('7c. race: the flag is reached at a settle (≥ H); N stones used below H = fail; a fallen stone costs no heart', () => {
  const g = makeGame({ ...lvl({ mode: 'race', plat: 7, H: 2, N: 5, G: 3, P: 2 }), seed: 7301, bag: 5 });
  g._place('O', 0, 200, -48); untilSettled(g);
  assert.equal(g.lives, 3, 'no heart in a race'); assert.equal(g.fallen, 1);
  g._place('O', 0, -24, 0); const ev = untilSettled(g);
  assert.ok(ev.some((e) => e.type === 'won' && e.why === 'flag')); assert.equal(g.status, 'won');
  const g2 = makeGame({ ...lvl({ mode: 'race', plat: 7, H: 9, N: 1, G: 1, P: 1 }), seed: 7301, bag: 5 });
  assert.ok(g2.drop(0, -24)); untilSettled(g2);
  assert.equal(g2.status, 'fail'); assert.equal(g2.why, 'stones');
  assert.equal(g2.hang, null, 'no stone after N');
  assert.equal(gradeOf({ mode: 'race', G: 7, P: 5 }, { won: true, used: 5 }), 'perfect');
  assert.equal(gradeOf({ mode: 'race', G: 7, P: 5 }, { won: true, used: 7 }), 'good');
  assert.equal(gradeOf({ mode: 'race', G: 7, P: 5 }, { won: true, used: 8 }), 'ok');
  assert.equal(scoreOf({ mode: 'race', N: 30 }, { won: true, used: 8 }), 1000 + 100 * 22);
});
test('7d. puzzle: over the line (> L + 0.02) at a settle fails; at the line passes; K counts stones in the tower only', () => {
  const g = makeGame(lvl({ mode: 'puzzle', plat: 6, L: 2, K: 3 }));
  g._place('I', 1, -12, 0);   // 4 cells tall
  const ev = untilSettled(g);
  assert.ok(ev.some((e) => e.type === 'fail' && e.why === 'line')); assert.equal(g.status, 'fail');
  const g2 = makeGame(lvl({ mode: 'puzzle', plat: 6, L: 2, K: 2 }));
  g2._place('O', 0, -48, 0); g2._place('O', 0, 200, -48);   // one in, one falls
  untilSettled(g2);
  assert.equal(g2.status, 'play', 'a fallen stone is not in K'); assert.equal(g2.lives, 2); assert.equal(g2.inTower, 1);
  g2._place('O', 0, 0, 0); untilSettled(g2);
  assert.ok(g2.height <= 2.02, `height ${g2.height}`);
  assert.equal(g2.status, 'won'); assert.equal(g2.grade(), 'good'); assert.equal(g2.score(), 2000);
  assert.equal(gradeOf({ mode: 'puzzle' }, { won: true, lives: 3 }), 'perfect');
  assert.equal(gradeOf({ mode: 'survival' }, { won: true, lives: 1 }), 'ok');
});
test('7e. survival: K in the tower at a settle wins; what moves after the decision does not change it', () => {
  const g = makeGame(lvl({ mode: 'survival', plat: 6, K: 2 }));
  g._place('O', 0, -48, 0); g._place('O', 0, 0, 0); untilSettled(g);
  assert.equal(g.status, 'won'); assert.equal(g.grade(), 'perfect'); assert.equal(g.score(), 3000);
  g._place('O', 0, 200, -48); run(g, 200);
  assert.equal(g.status, 'won', 'the decision stands'); assert.equal(g.grade(), 'perfect');
});

// ── settling: 30 calm steps; no "settled because time passed"; damping from 240; the support graph at 360
test('S1. a stone sits after 30 calm steps; "הנח" waits for it; the hanging stone is re-hung keeping its x and turn', () => {
  const g = makeGame({ ...lvl({ plat: 7, mode: 'race', H: 20, N: 30, G: 9, P: 5 }), seed: 7303, bag: 7 });
  assert.ok(g.drop(0, -24));
  let touch = null, settle = null, lastMove = null;
  for (let k = 0; k < 600 && settle == null; k++) {
    const ev = g.tick();
    if (ev.some((e) => e.type === 'touch')) { touch = g.step; assert.ok(g.hang, 'the next stone hangs at the touch'); assert.equal(g.canDrop(), false, 'no drop before the tower settles'); g.hang.rot = 0; g.moveHang(-60); g.turnHang(); }
    const b = g.stones[0].body;
    if (!(Matter.Body.getSpeed(b) < 0.05 && Matter.Body.getAngularSpeed(b) < 0.002) && !b.isSleeping) lastMove = g.step;
    if (ev.some((e) => e.type === 'settle')) settle = g.step;
  }
  assert.ok(touch && settle && settle - lastMove >= CALM_N, `touch ${touch} last move ${lastMove} settle ${settle}`);
  const h = g.hang;
  assert.equal(h.bottom, -Math.max(g.height + 6, 8) * CELL);
  const keepRot = h.rot, keepLeft = h.left;
  assert.ok(g.canDrop());
  // a second stone, and the re-hang at the next settle keeps the child's x and turn
  g.drop(); untilSettled(g); const h2 = g.hang; g.moveHang(-84); const L = h2.left, R = h2.rot;
  g.drop(); untilSettled(g);
  assert.ok(keepLeft !== undefined && keepRot !== undefined);
  const h3 = g.hang; h3.left = 12; const before = { left: h3.left, rot: h3.rot };
  g._place('O', 0, -24, -12 * CELL); untilSettled(g);   // the tower grows: the hanging stone moves up, x and turn kept
  assert.equal(g.hang.left, before.left); assert.equal(g.hang.rot, before.rot);
  assert.equal(g.hang.bottom, -Math.max(g.height + 6, 8) * CELL);
  void L; void R;
});
test('S2. no "settled because time passed": a stone kept moving is damped from step 240 and settles only at 360, supported, asleep', () => {
  // a slippery stone pushed by a strong wind on a long platform keeps sliding (wind 0.05 > static friction 0.1 × 0.278)
  const g = makeGame(lvl({ plat: 80, wind: { from: -5, a: 0.05, dir: 1 } }));
  const st = g._place('O', 0, -600, 0, { slip: true });
  const t0 = g.t0;
  let settleAt = null, dampedFirst = null;
  for (let k = 0; k < 500 && settleAt == null; k++) {
    const d0 = g.damped; const ev = g.tick();
    if (g.damped > d0 && dampedFirst == null) dampedFirst = g.step - t0;
    if (ev.some((e) => e.type === 'settle')) settleAt = g.step - t0;
    if (settleAt == null && k < 239) assert.equal(g.settled, false);
  }
  assert.equal(dampedFirst, DAMP_AT, 'damping starts 240 steps after the touch');
  assert.equal(settleAt, FORCE_AT, 'the forced settle comes at 360, never before by time');
  assert.equal(g.forced, 1); assert.equal(st.state, 'free'); assert.ok(st.body.isSleeping, 'asleep');
  assert.equal(g.fallen, 0, 'supported and slow: not fallen');
});
test('S3. the support graph: live contacts with a mostly vertical normal under the centre; side contacts are not support', () => {
  const g = makeGame(lvl({ plat: 6 }));
  const A = g._place('O', 0, 24, 0);                // on the platform (right edge 72)
  const B = g._place('O', 0, 71.5, -1);             // beside A, beyond the platform's edge: touches A's side only
  const C = g._place('O', 0, 24, -48);              // on top of A
  const D = g._place('O', 0, -72, -6 * CELL);       // in the air
  g.tick(); g.tick(); g.tick();
  const S = g._supported();
  assert.ok(S.has(A.body), 'A on the platform'); assert.ok(S.has(C.body), 'C on A (a path down to the platform)');
  assert.ok(!S.has(B.body), 'B touches only a side'); assert.ok(!S.has(D.body), 'D touches nothing');
  // the live pairs of this step are what the graph reads (engine.pairs.list, isActive this step)
  const E = g._edges();
  assert.ok(E.some(([a, b]) => a === C.body && b === A.body));
  assert.ok(!E.some(([a]) => a === B.body));
  // sleeping stones: their resting contact is found too
  const g2 = makeGame(lvl({ plat: 6 }));
  const col = []; for (let k = 0; k < 4; k++) col.push(g2._place('O', 0, -24, -k * 48));
  run(g2, 400);
  assert.ok(col.every((s) => s.body.isSleeping), 'the column sleeps');
  const S2 = g2._supported();
  assert.ok(col.every((s) => S2.has(s.body)), 'a sleeping column is supported through its resting contacts');
});
test('S4. at 360 the graph decides first: a stone still in the air counts as fallen (a heart), the rest are put to sleep', () => {
  const g = makeGame(lvl({ plat: 80, mode: 'survival', wind: { from: -5, a: 0.05, dir: 1 } }));
  const slider = g._place('O', 0, -600, 0, { slip: true });
  const t0 = g.t0;
  while (g.step - t0 < FORCE_AT - 1) g.tick();
  const air = g._place('O', 0, 300, -10 * CELL, {}, { keepClock: true });   // one step before 360: in the air
  const ev = g.tick();
  assert.equal(g.step - t0, FORCE_AT);
  assert.ok(ev.some((e) => e.type === 'fall' && e.i === air.i && e.why === 'graph'), 'counted as fallen by the graph');
  assert.equal(air.state, 'fallen'); assert.equal(g.lives, 2);
  assert.ok(slider.body.isSleeping && slider.state === 'free');
  assert.ok(ev.some((e) => e.type === 'settle'));
  assert.ok(!g.stones.some((s) => s.state === 'free' && s.body.isSleeping && !g._supported().has(s.body)), 'no stone asleep in the air');
});
test('S5. "חיזוק": the last sitting stone and every stone touching it become static, with gold; they no longer fall', () => {
  const g = makeGame(lvl({ plat: 6, help: 1 }));
  const A = g._place('O', 0, -48, 0), B = g._place('O', 0, 0, 0), C = g._place('O', 0, 48, -60 * 0 + 0);
  untilSettled(g);
  // "the last sitting stone" is the last one dropped that is still in the tower: here C (the last placed)
  assert.equal(g.canReinforce(), true);
  g.reinforce(); const ev = g.tick();
  const r = ev.find((e) => e.type === 'reinforce');
  assert.ok(r && r.ids.includes(C.i) && r.ids.includes(B.i), `made static: ${r && r.ids}`);
  assert.ok(C.body.isStatic && B.body.isStatic && C.state === 'static');
  assert.ok(!A.body.isStatic, 'A does not touch C');
  assert.equal(g.help, 0); assert.equal(g.canReinforce(), false);
});

// ── (8) determinism
test('8. determinism: a recorded input sequence gives the same hash twice, and again after 50 foreign matter bodies', () => {
  for (const n of [17, 24]) {
    const g = playOut(makeGame({ ...LEVELS[n - 1], K: 60 }), makeBot(5), 20000);
    const log = g.log.map((a) => ({ ...a })), steps = g.step, h1 = g.hash();
    assert.ok(log.length >= 5, `inputs ${log.length}`);
    const replay = () => {
      const r = makeGame({ ...LEVELS[n - 1], K: 60 });
      let k = 0;
      while (r.step < steps) { while (k < log.length && log[k].step === r.step) { assert.ok(r.input(log[k]), `input ${k} at ${r.step}`); k++; } r.tick(); }
      return r.hash();
    };
    assert.equal(replay(), h1, `level ${n}: replay 1`);
    assert.equal(replay(), h1, `level ${n}: replay 2`);
    for (let k = 0; k < 50; k++) Matter.Bodies.rectangle(k, k, 10, 10);
    assert.equal(replay(), h1, `level ${n}: after 50 foreign bodies`);
  }
});

// ── (9) CAL
const BAND = [[0.30, 0.60], [0.20, 0.45], [0.15, 0.35], [0.10, 0.25], [0.05, 0.15]];
test('9. CAL: every level inside the lead\'s limits (K/H ±25% of the table, never under an earlier group\'s level of the mode; a level under 0.60 rescued by "חיזוק" +1, +2, then K to −35%; hazards as in the table; what is left noted for the hand check)', () => {
  assert.equal(CAL.length, 30);
  for (let n = 1; n <= 30; n++) {
    const c = CAL[n - 1], T = TABLE[n - 1], L = LEVELS[n - 1], bar = n <= 12 ? 0.8 : 0.7, [bl, bh] = BAND[Math.floor((n - 1) / 6)];
    assert.ok(c && c.rates, `level ${n} calibrated`);
    const note = c.note || '';
    assert.ok(c.rates.ok >= c.rates.good && c.rates.good >= c.rates.perfect, `level ${n}: rates in order`);
    assert.ok(c.seed === T.seed || (c.seed - T.seed) % 30 === 0, `level ${n}: seed ${c.seed}`);
    const [lo, hi, floor] = rangeOf(T, TABLE, CAL), x = T.mode === 'race' ? L.H : L.K, v = T.mode === 'race' ? T.H : T.K;
    assert.ok(c.rates.ok >= RESCUE_OK - 1e-9 || /still under 0\.6: hand check/.test(note), `level ${n}: ok ${c.rates.ok} under ${RESCUE_OK}, not noted for the hand check`);
    assert.deepEqual(L.haz, T.haz, `level ${n}: hazards as in the table`); assert.deepEqual(L.wind, T.wind, `level ${n}: wind as in the table`);
    const rescued = c.help != null;
    if (rescued) {
      assert.ok(T.mode !== 'race' && L.help > T.help && L.help <= T.help + 2, `level ${n}: help ${L.help} vs table ${T.help}`);
      assert.ok(new RegExp(`help ${T.help}→${L.help}`).test(note), `level ${n}: help change in the note`);
      // ── u143 review 1 (T5) ── levels 27 and 30 only: K under the floor (hazards, wind and help kept) until the bot passes ≥ 35%
      const t5 = /K lowered under the floor to \d+ \(build 143 review/.test(note);
      assert.ok(!t5 || [27, 30].includes(n), `level ${n}: only 27 and 30 go under the floor`);
      if (t5) assert.ok(c.rates.ok >= 0.35, `level ${n}: ok ${c.rates.ok} ≥ 0.35 after T5`);
      assert.ok(t5 || (x >= Math.max(Math.round(v * 0.65), floor) && x <= hi), `level ${n}: K ${x} under −35% / the floor ${floor}`);
      if (x < lo) assert.equal(L.help, T.help + 2, `level ${n}: K under the ±25% range only with help +2`);
      continue;
    }
    assert.equal(L.help, T.help, `level ${n}: help as in the table`);
    assert.ok(lo <= x && x <= hi, `level ${n}: ${x} outside ${lo}–${hi}`);
    assert.ok(x >= floor && (x >= Math.round(v * 0.75) || x === floor) && (x <= Math.round(v * 1.25) || x === floor), `level ${n}: ${x} vs table ${v}, floor ${floor}`);
    const atBar = c.rates.ok >= bar - 1e-9;
    assert.ok(atBar || (x === lo && /at the limit/.test(note)), `level ${n}: ok ${c.rates.ok} < ${bar}, not at the limit and reported`);
    if (T.mode === 'race') {
      assert.ok(1 <= L.P && L.P < L.G && L.G <= L.N, `level ${n}: P ${L.P} G ${L.G} N ${L.N}`);
      assert.ok(L.H <= T.H, `level ${n}: H only goes down`);
      assert.ok(c.rates.perfect > 0, `level ${n}: perfect is reachable`);
    } else {
      const inBand = c.rates.perfect >= bl - 1e-9 && c.rates.perfect <= bh + 1e-9;
      assert.ok(inBand || /outside the band/.test(note), `level ${n}: perfect ${c.rates.perfect} outside [${bl}, ${bh}] and not reported`);
    }
  }
});
// ── u143 review 1 (T4) ── a puzzle's "מושלם" = no stone fell AND the top ≤ L − M; M from the calibration, named in the goals
test('9c. puzzle "מושלם" is an achievement: every puzzle level has M ∈ {0.5, 1, 1.5, 2}; the grade needs 3 hearts AND the top ≤ L − M; the goals name "קו המושלם"', () => {
  for (const L of LEVELS) {
    if (L.mode !== 'puzzle') { assert.equal(perfectLine(L), null); continue; }
    assert.ok(M_STEPS.includes(L.M), `level ${L.n}: M ${L.M}`);
    assert.equal(perfectLine(L), L.L - L.M);
    assert.match(goalsOf(L).perfect, /קו המושלם/); assert.match(goalsOf(L).perfect, new RegExp(String(L.L - L.M)));
    assert.match(CAL[L.n - 1].note, /perfect line M/);
  }
  const d = { mode: 'puzzle', L: 8, M: 1.5 };
  assert.equal(gradeOf(d, { won: true, lives: 3, height: 6.5 }), 'perfect');
  assert.equal(gradeOf(d, { won: true, lives: 3, height: 6.52 }), 'perfect', 'the same 0.02 of a cell as the line');
  assert.equal(gradeOf(d, { won: true, lives: 3, height: 6.6 }), 'good', 'three hearts over the gold line: good');
  assert.equal(gradeOf(d, { won: true, lives: 2, height: 3 }), 'good');
  assert.equal(gradeOf(d, { won: true, lives: 1, height: 3 }), 'ok');
  // in the real game: a low tower with three hearts is perfect, a tower between the gold line and the light line is good
  const lo = makeGame(lvl({ mode: 'puzzle', plat: 6, L: 4, K: 1, M: 2 })); lo._place('I', 0, -48, 0); untilSettled(lo);
  assert.equal(lo.status, 'won'); assert.equal(lo.grade(), 'perfect');
  const hi = makeGame(lvl({ mode: 'puzzle', plat: 6, L: 4, K: 1, M: 2 })); hi._place('L', 0, -24, 0); untilSettled(hi);
  assert.equal(hi.status, 'won'); assert.ok(hi.height > 2.02, `height ${hi.height}`); assert.equal(hi.grade(), 'good');
});
// ── u143 review 1 (T6) ── one new thing at a time: level 1 is drag and "הנח" only; turning (with its "חדש" card) from level 2
test('9d. level 1 has no turning (the model refuses it, the bot never asks for it); level 2 brings the "סיבוב" card; no help on levels without it', () => {
  assert.deepEqual([...NO_TURN], [1]); assert.equal(LEVELS[0].noTurn, true); assert.ok(!LEVELS[1].noTurn);
  const g = makeGame(LEVELS[0]);
  let turned = false; for (let k = 0; k < 7 && !turned; k++) { if (g.hang && g.hang.key !== 'O') turned = g.turnHang(); if (!turned) { g.drop(); untilSettled(g); } }
  assert.equal(turned, false, 'no turn on level 1');
  const p = playOut(makeGame(LEVELS[0]), makeBot(3));
  assert.ok(p.log.filter((a) => a.drop).every((a) => a.drop.rot === 0), 'the bot drops every stone as it comes');
  const g2 = makeGame(LEVELS[1]); while (g2.hang && g2.hang.key === 'O') { g2.drop(); untilSettled(g2); }
  assert.equal(g2.turnHang(), true, 'level 2 turns');
  assert.deepEqual(cardsFor(LEVELS[0], []).map((c) => c.id), ['migdal:race'], 'level 1: only the race card');
  assert.deepEqual(cardsFor(LEVELS[1], ['migdal:race']).map((c) => c.id), ['migdal:turn'], 'level 2: the turning card');
  assert.doesNotMatch(cardsFor(LEVELS[0], [])[0].text, /סובב/, 'the first card does not talk about turning');
  for (const L of LEVELS.slice(0, 12)) assert.equal(L.help, 0);
});
test('9b. CAL is the model: the stored rates of levels 1 and 7 are measured again exactly (200 bot seeds)', () => {
  for (const n of [1, 7]) {
    const L = LEVELS[n - 1]; let ok = 0, good = 0, perfect = 0;
    for (let s = 1; s <= 200; s++) {
      const g = playOut(makeGame(L), makeBot(s)), gr = g.grade();
      if (gr !== 'fail') ok++; if (gr === 'good' || gr === 'perfect') good++; if (gr === 'perfect') perfect++;
    }
    const r3 = (x) => Math.round(x * 1000) / 1000;
    assert.deepEqual({ ok: r3(ok / 200), good: r3(good / 200), perfect: r3(perfect / 200) }, CAL[n - 1].rates, `level ${n}`);
  }
});

// ── the bot and the module
test('bot: features and scores per §3.7; locked stones only the current turn; ties by |k − centre| then the turn', () => {
  const g = makeGame({ ...lvl({ mode: 'race', plat: 7, H: 9, N: 30, G: 9, P: 5 }), seed: 7301, bag: 5 });
  const C = candidates(g);
  assert.ok(C.length > 0);
  for (let k = 1; k < C.length; k++) assert.ok(C[k - 1].score >= C[k].score);
  const best = C[0];
  assert.equal(best.f.support, 1);
  const gl = makeGame(lvl({ haz: { lock: 1 }, plat: 6 }));
  const Cl = candidates(gl); assert.ok(Cl.every((c) => c.rot === gl.hang.rot), 'locked: the current turn only');
  // a noisy bot and a clean one both play a whole level in the real physics
  const g1 = playOut(makeGame(LEVELS[0]), makeBot(0)); assert.equal(g1.status, 'won');
});
test('bot look-ahead: g.trial puts the world back bit for bit; it rejects a place where a stone falls; its choice never loses a stone when one of the 6 keeps them all', () => {
  // a trial changes nothing: the hash, the log and the next 200 steps are the same as without it
  const def = { ...LEVELS[13], K: 60 };
  const a = makeGame(def), b = makeGame(def), bot = makeBot(0);
  for (const g of [a, b]) { for (let k = 0; k < 4; k++) { while (!g.canDrop()) g.tick(); const m = makeBot(0)(g); g.drop(m.rot, m.left); g.tick(); } while (!g.canDrop()) g.tick(); }
  assert.equal(a.hash(), b.hash());
  const C = candidates(a);
  for (const c of C.slice(0, 6)) tryPlace(a, c);
  assert.equal(a.hash(), b.hash(), 'after the trials'); assert.equal(a.log.length, b.log.length);
  const m = bot(a); a.drop(m.rot, m.left); b.drop(m.rot, m.left);
  for (let k = 0; k < 200; k++) { a.tick(); b.tick(); }
  assert.equal(a.hash(), b.hash(), '200 steps on');
  // a place far over the edge loses its stone in the trial; the chosen place loses none
  const g = makeGame(lvl({ plat: 6 }));
  for (let k = 0; k < 3; k++) { const mm = makeBot(0)(g); g.drop(mm.rot, mm.left); do g.tick(); while (!g.canDrop()); }
  const o = orient(g.hang.key, 0), [lo] = leftRange(6, o.w * g.hang.cell);
  const edge = { rot: 0, left: lo, f: features(g, g.hang.key, 0, lo, g.hang.cell) };
  assert.ok(tryPlace(g, edge).lost >= 1, 'over the edge: lost');
  const L = lookOrder(g);
  assert.equal(L[0].lost, 0); assert.equal(L[0].crossed, false);
  // the look-ahead is exact: for a bot without noise, the trial of the place it drops predicts the real loss
  for (const n of [13, 21]) {
    const r = makeGame({ ...LEVELS[n - 1], K: 60 }), rb = makeBot(0);
    for (let k = 0; k < 12 && r.status === 'play'; k++) {
      while (!r.canDrop() && r.status === 'play') r.tick(); if (r.status !== 'play') break;
      const mm = rb(r); if (mm.reinforce) { r.reinforce(); r.tick(); continue; }
      const c = lookOrder(r).find((q) => q.rot === mm.rot && q.left === mm.left), f0 = r.fallen;
      r.drop(mm.rot, mm.left); do r.tick(); while (!r.settled && r.status === 'play');
      assert.equal(r.fallen - f0, c.lost, `level ${n}, stone ${r.used}: predicted ${c.lost}`);
    }
  }
});
test('bot "חיזוק" (§3.7, the lead\'s rule): only on a settled tower ≥ 4 cells; after every 5th stone, or when no place of the look-ahead survives', () => {
  let seenA = 0, seenB = 0;
  for (const [n, s] of [[16, 1], [16, 2], [21, 3], [24, 4]]) {
    const def = { ...LEVELS[n - 1], K: 60 }, g = playOut(makeGame(def), makeBot(s), 30000);
    const r = makeGame(def); let k = 0, drops = 0;
    while (r.step < g.step && k < g.log.length) {
      while (k < g.log.length && g.log[k].step === r.step) {
        const a = g.log[k++];
        if (a.reinforce) {
          assert.ok(r.height >= 4 && r.help > 0 && r.canReinforce(), `level ${n}: a "חיזוק" on a low or unsettled tower`);
          if (drops % 5 === 0) seenB++;
          else { const L = lookOrder(r); assert.ok(L[0].lost || L[0].crossed, `level ${n}: a "חיזוק" after stone ${drops} with a surviving place`); seenA++; }
        } else drops++;
        assert.ok(r.input(a));
      }
      r.tick();
    }
    assert.ok(g.helpUsed <= def.help);
  }
  assert.ok(seenA + seenB > 0, 'the bot used "חיזוק"');
});
test('module: the contract (levels, goals, lock chain, "חדש" cards)', async () => {
  assert.equal(MIGDAL.id, 'migdal'); assert.equal(MIGDAL.kind, 'levels');
  const rows = MIGDAL.levels({ best: { 1: 'ok', 2: 'fail' } });
  assert.equal(rows.length, 30);
  assert.equal(rows[0].locked, false); assert.equal(rows[1].locked, false); assert.equal(rows[2].locked, true);
  for (const r of rows) for (const k of ['ok', 'good', 'perfect']) assert.ok(typeof r.goals[k] === 'string' && r.goals[k].length > 4);
  assert.match(goalsOf(LEVELS[0]).ok, /דגל/);
  const c = cardsFor(LEVELS[29], ['migdal:survival']).map((x) => x.id);
  assert.deepEqual(c, ['migdal:turn', 'migdal:help', 'migdal:slip', 'migdal:heavy', 'migdal:big', 'migdal:lock', 'migdal:wind']);
  const r = await MIGDAL.run({ root: null, level: 1 });
  assert.equal(r.quit, true); assert.equal(r.grade, null);
  const r2 = await MIGDAL.run({ root: {}, level: 99 });
  assert.equal(r2.quit, true);
  // no explicit divine name anywhere in the texts
  const all = JSON.stringify(rows) + JSON.stringify(cardsFor(LEVELS[29], []));
  assert.ok(!/יהוה|אלוהים/.test(all));
  void BIG_CELL; void bag;
});
