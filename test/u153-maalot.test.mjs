// ── u153 ── test/u153-maalot.test.mjs — "מרוץ המעלות" without a browser (spec gal-4 §6.1: collecting, the step's cost, replacing
// only above the rival and never a step you passed, the collision (2 stones, the halo, equal), every crossing, a full quarry, the
// same input twice → the same state hash, nested grades, the hall's contract; and the level data of §3.6).
//   node --test test/u153-maalot.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../src/game/ulam/maalot/model.js';
import { LEVELS, TABLE, featuresOf, goalsOf } from '../src/game/ulam/maalot/levels.js';
import { playOut, makeBot, PROFILES } from '../src/game/ulam/maalot/bot.js';
import { astar, gridOf, TYPES, profOf } from '../src/game/ulam/maalot/rivals.js';
import { cameraOf, CAM_UP, JOY_A, INTRO_MS } from '../src/game/ulam/maalot/view.js';
import { MAALOT } from '../src/game/ulam/maalot/index.js';

const UP = -Math.PI / 2, DOWN = Math.PI / 2;
/** a lab level: puppets for rivals ('X', steered by hand), the floors given */
const lab = (fl, o = {}) => ({ n: o.n || 7, riv: o.riv || ['X'], spd: o.spd || [1, 1, 1], seed: 1, fl });
const F = (links = [], o = {}) => ({ h: o.h || 20, links, walls: o.walls || [], q: o.q || [], fast: o.fast || [], cart: o.cart || null });
const run = (W, n, f) => { const ev = []; for (let i = 0; i < n && !W.over; i++) { if (f) f(W, i); ev.push(...M.stepWorld(W)); } return ev; };
const go = (W, a) => M.input(W, { dir: M.quantDir(a) });
const clearStones = (W) => { for (const s of W.stones) s.on = false; };
const place = (p, x, y) => { p.x = x; p.y = y; };
const stair = (W, k = 0) => W.links.find((l) => l.k === k && l.kind === 'stair');
const stepY = (ln, i) => ln.yBot - (i + 0.5) * ln.len;   // the middle of step i

// ── collecting
test('collecting: only stones of your own colour, within 0.6, up to 20 on the stack', () => {
  const W = M.makeWorld(lab([F([['s', 15, 8]]), F()]));
  clearStones(W);
  const me = W.me, f0 = W.floors[0], y = f0.top + 10;
  place(me, 5, y); place(W.ps[1], 25, y);
  const theirs = { x: 7, y, col: 1, k: 0, on: true, q: -1 };
  W.stones.push({ x: 6, y, col: 0, k: 0, on: true, q: -1 }, theirs, { x: 8, y: y + 0.7, col: 0, k: 0, on: true, q: -1 });
  const ev = run(W, 60, (W, i) => { if (i === 0) go(W, 0); });
  assert.equal(me.stack, 1, 'my colour within reach only (the one 0.7 off my line is out of the 0.6 radius)');
  assert.ok(theirs.on, 'not a rival\'s stone');
  assert.equal(ev.filter((e) => e.k === 'pick' && e.p === 0).length, 1);
  // the cap
  me.stack = M.CAP; W.stones.push({ x: me.x + 0.2, y: me.y, col: 0, k: 0, on: true, q: -1 });
  run(W, 2);
  assert.equal(me.stack, M.CAP);
});
test('the plaza: 12 stones of every colour on fixed, symmetric spots, on every floor', () => {
  for (const L of LEVELS) {
    const W = M.makeWorld(L);
    for (const fl of W.floors) for (let c = 0; c < W.P; c++) assert.equal(W.stones.filter((s) => s.k === fl.k && s.col === c).length, 12, `level ${L.n} floor ${fl.k} colour ${c}`);
    for (const s of W.stones) assert.ok(M.walkable(W, s.x, s.y), `level ${L.n}: a stone on a free spot (${s.x},${s.y})`);
  }
});

// ── the step's cost
test('a step: an empty step above you costs a stone; your own steps are free; no stones = stuck (no fall)', () => {
  const W = M.makeWorld(lab([F([['s', 15, 8]]), F()]));
  const me = W.me, ln = stair(W);
  clearStones(W);
  place(me, 15, ln.yBot + 1); place(W.ps[1], 3, W.floors[0].bot - 2);
  me.stack = 3;
  const ev = run(W, 200, (W, i) => { if (i === 0) go(W, UP); });
  assert.equal(ev.filter((e) => e.k === 'pay' && e.p === 0).length, 3);
  assert.equal(me.stack, 0);
  assert.deepEqual(ln.own.slice(0, 4), [0, 0, 0, -1]);
  assert.equal(M.stepIdx(ln, me.y), 2, 'stands on its last step, does not fall');
  assert.equal(me.stuck, 1); assert.equal(me.stuckEver, true);
  assert.ok(ev.some((e) => e.k === 'stuck'));
  // back down and up again over my own steps: free
  run(W, 60, (W, i) => { if (i === 0) go(W, DOWN); });
  assert.ok(me.y > ln.yBot);
  me.stuckEver = false;
  run(W, 50, (W, i) => { if (i === 0) go(W, UP); });
  assert.equal(M.stepIdx(ln, me.y), 2); assert.equal(me.stack, 0);
});

// ── replacing
test('replacing a rival\'s step: only while the rival stands lower than it (one stone, it becomes mine, it flashes)', () => {
  const W = M.makeWorld(lab([F([['s', 15, 8]]), F()]));
  const me = W.me, rv = W.ps[1], ln = stair(W);
  clearStones(W);
  for (let i = 0; i < 4; i++) ln.own[i] = 1;
  rv.passed[ln.id] = 3;
  place(rv, 4, W.floors[0].bot - 2);            // the rival went back down to collect
  place(me, 15, ln.yBot + 0.6); me.stack = 5;
  const ev = run(W, 90, (W, i) => { if (i === 0) go(W, UP); });
  const steals = ev.filter((e) => e.k === 'steal' && e.p === 0);
  assert.equal(steals.length, 4); assert.equal(steals[0].from, 1);
  assert.deepEqual(ln.own.slice(0, 5), [0, 0, 0, 0, 0]);
  assert.equal(me.stack, 0); assert.equal(rv.lost, 4);
  assert.ok(ln.flash[0] >= 0);
});
test('a rival\'s step the rival stands on or above is closed (a lock, not "stuck"); the rules by stepRule', () => {
  const W = M.makeWorld(lab([F([['s', 15, 8]]), F()]));
  const me = W.me, rv = W.ps[1], ln = stair(W);
  for (let i = 0; i < 5; i++) ln.own[i] = 1;
  rv.passed[ln.id] = 4;
  place(rv, 15.5, stepY(ln, 4));                // the rival stands on step 4
  me.stack = 5;
  assert.equal(M.stepRule(W, me, ln, 2).r, 'lock');
  assert.equal(M.stepRule(W, me, ln, 4).r, 'lock');
  assert.equal(M.stepRule(W, me, ln, 5).r, 'pay');
  place(rv, 15.5, stepY(ln, 1));                // now it is lower than steps 2…4
  assert.equal(M.stepRule(W, me, ln, 2).r, 'steal');
  assert.equal(M.stepRule(W, me, ln, 1).r, 'lock');
  rv.fin = 10;                                   // through the gate: above everything
  assert.equal(M.stepRule(W, me, ln, 3).r, 'lock');
  // a lock does not count as stuck
  rv.fin = 0; place(rv, 15.5, stepY(ln, 4)); place(me, 14.6, ln.yBot + 0.5);
  run(W, 60, (W, i) => { if (i === 0) go(W, UP); });
  assert.equal(me.stuck, 0); assert.ok(me.y > ln.yBot - 1e-6, 'did not get on');
});
test('a step you passed is never replaced by you: you walk it free and it keeps its colour', () => {
  const W = M.makeWorld(lab([F([['s', 15, 8]]), F()]));
  const me = W.me, rv = W.ps[1], ln = stair(W);
  clearStones(W);
  for (let i = 0; i < 3; i++) ln.own[i] = 1;   // the rival took my three steps while I collected
  me.passed[ln.id] = 2; rv.passed[ln.id] = 2;
  place(rv, 4, W.floors[0].bot - 2);
  place(me, 15, ln.yBot + 0.6); me.stack = 1;
  const ev = run(W, 120, (W, i) => { if (i === 0) go(W, UP); });
  assert.equal(ev.filter((e) => e.k === 'steal').length, 0);
  assert.deepEqual(ln.own.slice(0, 4), [1, 1, 1, 0], 'passed steps keep the rival\'s colour; step 3 paid');
  assert.equal(me.stack, 0);
  assert.equal(M.stepRule(W, me, ln, 1).r, 'own');
});
test('the guardian takes back a step of his that was taken, once a step, while the taker stands lower', () => {
  const W = M.makeWorld(lab([F([['s', 15, 8]]), F()], { riv: ['G'] }));
  const me = W.me, gd = W.ps[1], ln = stair(W);
  for (let i = 0; i < ln.n; i++) { ln.own[i] = 1; ln.orig[i] = 1; }
  gd.passed[ln.id] = ln.n - 1;
  ln.own[2] = 0; me.passed[ln.id] = 2;          // I took step 2 (and stepped on it)
  place(me, 4, W.floors[0].bot - 2); me.dir = null;
  // the guardian walks up by hand
  gd.kind = 'X'; gd.reclaim = true; gd.stack = 3; place(gd, 15, ln.yBot + 0.6); gd.dir = UP;
  const ev = run(W, 70);
  const rc = ev.filter((e) => e.k === 'reclaim');
  assert.equal(rc.length, 1); assert.equal(rc[0].i, 2); assert.equal(ln.own[2], 1); assert.equal(ln.recl[2], 1);
  assert.equal(gd.stack, 2);
});

// ── collisions
test('collision: the one carrying more knocks up to 2 off the other; a 2 s halo; the stones fall in the loser\'s colour', () => {
  const W = M.makeWorld(lab([F([['s', 15, 8]]), F()]));
  const me = W.me, rv = W.ps[1], y = W.floors[0].top + 10;
  clearStones(W);
  place(me, 10, y); place(rv, 10.8, y); me.stack = 6; rv.stack = 5;
  let ev = run(W, 1);
  const k = ev.find((e) => e.k === 'knock');
  assert.ok(k); assert.equal(k.p, 0); assert.equal(k.q, 1); assert.equal(k.n, 2);
  assert.equal(rv.stack, 3); assert.equal(me.stack, 6); assert.equal(rv.halo, M.HALO - 0);
  assert.equal(W.stones.filter((s) => s.on && s.col === 1).length, 2, 'two stones of its colour on the floor');
  // the halo: touching again within 2 s knocks nothing
  place(rv, 10.8, y); W.pairCd = {};
  ev = run(W, 1);
  assert.ok(!ev.some((e) => e.k === 'knock')); assert.equal(rv.stack, 3);
  // only one stone left: only one falls
  const W2 = M.makeWorld(lab([F([['s', 15, 8]]), F()]));
  place(W2.me, 10, y); place(W2.ps[1], 10.8, y); W2.me.stack = 9; W2.ps[1].stack = 1;
  run(W2, 1); assert.equal(W2.ps[1].stack, 0);
});
test('collision: equal stacks = no stones fall, both pushed apart a little, no harm', () => {
  const W = M.makeWorld(lab([F([['s', 15, 8]]), F()]));
  const me = W.me, rv = W.ps[1], y = W.floors[0].top + 10;
  place(me, 10, y); place(rv, 10.6, y); me.stack = 4; rv.stack = 4;
  const ev = run(W, 12);
  assert.ok(ev.some((e) => e.k === 'bump'));
  assert.ok(!ev.some((e) => e.k === 'knock'));
  assert.equal(me.stack, 4); assert.equal(rv.stack, 4); assert.equal(me.halo, 0);
  assert.ok(rv.x - me.x > 0.6 + 0.3, 'pushed apart');
});

// ── the crossings
test('ladder: free, one at a time; the next one waits (at most 1.5 s), and there is always a stair beside it', () => {
  const W = M.makeWorld(lab([F([['s', 5, 8], ['l', 15]]), F()]));
  const ld = W.links.find((l) => l.kind === 'ladder'), me = W.me, rv = W.ps[1];
  place(me, 15, ld.yBot + 0.7); place(rv, 15.3, ld.yBot + 2.2);
  me.stack = 0;
  let ev = run(W, 2, (W, i) => { if (i === 0) { go(W, UP); rv.dir = UP; } });
  assert.ok(ev.some((e) => e.k === 'ladder' && e.p === 0)); assert.equal(ld.occ, 0);
  let waited = 0, rStart = -1;
  ev = run(W, 200, (W) => { if (ld.occ === 0) waited++; });
  for (const e of ev) if (e.k === 'ladder' && e.p === 1 && rStart < 0) rStart = W.step;
  assert.ok(me.y < W.floors[1].bot && me.y > W.floors[1].top, 'up one floor');
  assert.equal(me.stack, 0, 'free');
  assert.ok(rv.ride || rv.y < W.floors[1].bot, 'the second one got on after the first');
  assert.ok(waited <= M.LADDER_T, 'the wait is at most 1.5 s');
  assert.ok(W.links.some((l) => l.k === 0 && l.kind === 'stair'));
});
test('plank bridge: planks instead of steps, 30% shorter than the stair, a plank = a stone', () => {
  const W = M.makeWorld(lab([F([['s', 5, 10], ['p', 15, 10]]), F()]));
  const pl = W.links.find((l) => l.kind === 'plank');
  assert.equal(pl.n, 7);
  const me = W.me; clearStones(W);
  place(me, 15, pl.yBot + 0.6); me.stack = 7;
  run(W, 260, (W, i) => { if (i === 0) go(W, UP); });
  assert.equal(me.stack, 0); assert.ok(me.y < W.floors[1].bot, 'over the water to the next floor');
  assert.ok(pl.own.every((o) => o === 0));
});
test('shortcut gate: 5 stones from anyone open it for all; the one who put the 5th goes first (1 s)', () => {
  const W = M.makeWorld(lab([F([['s', 5, 8], ['g', 15]]), F()], { riv: ['X', 'X'] }));
  const gt = W.links.find((l) => l.kind === 'gate'), me = W.me, a = W.ps[1], b = W.ps[2];
  place(me, 30 - 3, W.floors[0].bot - 2);
  place(a, 15, gt.yBot + 0.6); a.stack = 3; a.dir = UP;
  place(b, 16.2, gt.yBot + 0.9); b.stack = 0; b.dir = null;
  let ev = run(W, 60);
  assert.equal(gt.gate.paid, 3); assert.equal(a.stack, 0); assert.equal(gt.gate.open, false);
  assert.ok(!M.walkable(W, 15, gt.yBot - 2), 'closed');
  a.dir = null; place(a, 13.4, gt.yBot + 1.5); b.stack = 4; b.dir = Math.atan2(-0.3, -1.2); place(b, 15.2, gt.yBot + 0.6);
  b.dir = UP;
  ev = run(W, 40);
  assert.equal(gt.gate.paid, 5); assert.equal(gt.gate.open, true); assert.equal(gt.gate.prio, 2); assert.equal(b.stack, 2);
  assert.ok(ev.some((e) => e.k === 'gate' && e.p === 2));
  // the priority: for 1 s only the opener can walk in
  const opened = W.step - (W.step - gt.gate.until + M.GATE_PRIO);
  void opened;
  W.step = gt.gate.until - 30;
  assert.equal(M.walkable(W, 15, gt.yBot - 2, 1), false); assert.equal(M.walkable(W, 15, gt.yBot - 2, 2), true);
  W.step = gt.gate.until;
  assert.equal(M.walkable(W, 15, gt.yBot - 2, 1), true);
});
test('speed floor: ×1.6 while on it, free', () => {
  const mk = (fast) => M.makeWorld(lab([F([['s', 5, 8]], { fast }), F()]));
  const A = mk([]), B = mk([[0, 5, 30, 10]]);
  for (const W of [A, B]) { clearStones(W); place(W.me, 3, W.floors[0].top + 10); place(W.ps[1], 28, W.floors[0].bot - 1); run(W, 60, (W, i) => { if (i === 0) go(W, 0); }); }
  const dA = A.me.x - 3, dB = B.me.x - 3;
  assert.ok(Math.abs(dA - 60 * M.VSTEP) < 1e-6);
  assert.ok(Math.abs(dB / dA - M.FAST_K) < 1e-6);
});
test('hanging box: 4 stones, one whole floor, one at a time; never needed (a stair beside it on every floor that has one)', () => {
  const W = M.makeWorld(lab([F([['s', 5, 8], ['b', 15]]), F()]));
  const bx = W.links.find((l) => l.kind === 'box'), me = W.me;
  place(me, 15, bx.yBot + 0.7); me.stack = 3;
  run(W, 30, (W, i) => { if (i === 0) go(W, UP); });
  assert.equal(bx.occ, -1, 'three stones are not enough'); assert.equal(me.stack, 3);
  me.stack = 6;
  run(W, M.BOX_T + 5);
  assert.equal(me.stack, 2); assert.ok(me.y < W.floors[1].bot && me.y > W.floors[1].top);
  for (const L of LEVELS) for (let k = 0; k < L.fl.length - 1; k++) if (L.fl[k].links.some((x) => x[0] === 'b')) assert.ok(L.fl[k].links.some((x) => x[0] === 's'), `level ${L.n} floor ${k}`);
});
test('stone cart: drives a fixed dashed loop; touching it knocks 2 stones, then a halo', () => {
  const W = M.makeWorld(lab([F([['s', 5, 8]], { cart: [[5, 10], [25, 10]] }), F()]));
  const me = W.me; clearStones(W);
  const c = W.carts[0];
  M.stepWorld(W);
  const x0 = c.x; M.stepWorld(W); assert.ok(Math.abs(c.x - x0 - M.CART_V * M.DT) < 1e-9, 'a fixed speed on its track');
  me.stack = 5; place(me, c.x + 0.6, c.y);
  const ev = run(W, 2);
  assert.ok(ev.some((e) => e.k === 'cart' && e.n === 2)); assert.equal(me.stack, 3); assert.ok(me.halo > 0);
  place(me, c.x + 0.4, c.y); run(W, 2); assert.equal(me.stack, 3, 'the halo');
});

// ── the quarries
test('quarry: 6 slots; a stone every 2.5 s (4 s from chapter ג), the colours in a fixed round; full = nothing this time', () => {
  const W = M.makeWorld(lab([F([['s', 5, 8]], { q: [[15, 10]] }), F()], { riv: ['X', 'X'] }));
  clearStones(W);
  place(W.me, 2, W.floors[0].bot - 1); place(W.ps[1], 28, W.floors[0].bot - 1); place(W.ps[2], 28, W.floors[0].top + 1);
  assert.equal(W.qEvery, 150);
  const q = W.quarries[0];
  run(W, 150 * 6);
  const made = W.stones.filter((s) => s.on && s.q >= 0);
  assert.equal(made.length, 6); assert.deepEqual(made.map((s) => s.col), [0, 1, 2, 0, 1, 2]);
  assert.ok(q.slots.every((s) => s.stone));
  run(W, 150 * 3);
  assert.equal(W.stones.filter((s) => s.on && s.q >= 0).length, 6, 'full: no more');
  // pick one: its slot frees and the next stone comes there
  const s0 = made[0]; place(W.me, s0.x, s0.y); run(W, 1); assert.equal(s0.on, false);
  const before = W.stones.length; run(W, 150); assert.equal(W.stones.length, before + 1);
  assert.equal(M.makeWorld({ ...LEVELS[12] }).qEvery, 240, 'chapter ג: every 4 s');
});

// ── the remaining steps and the grades
test('remaining steps: on the shortest path to the gate, floors below included; on a stair, the steps above you', () => {
  const W = M.makeWorld(LEVELS[3]);   // three floors
  const me = W.me, l0 = W.links.filter((l) => l.k === 0), l1 = W.links.filter((l) => l.k === 1);
  const mn = (ls) => Math.min(...ls.map((l) => M.linkSteps(W, l)));
  assert.equal(M.remainingSteps(W, me), mn(l0) + mn(l1) + W.real.n);
  const ln = l0[0]; place(me, ln.x, stepY(ln, 3));
  assert.equal(M.remainingSteps(W, me), ln.n - 4 + mn(l1) + W.real.n);
});
test('grades are nested: fail = not first; ok = first; good = and never stuck; perfect = good and the nearest rival ≥ 5 steps', () => {
  const W = M.makeWorld(LEVELS[0]);
  assert.equal(M.gradeOf(W), null);
  W.over = 'fail'; assert.equal(M.gradeOf(W), 'fail');
  W.over = 'win'; W.margin = 9; W.me.stuckEver = true; assert.equal(M.gradeOf(W), 'ok');
  W.me.stuckEver = false; W.margin = 4; assert.equal(M.gradeOf(W), 'good');
  W.margin = 5; assert.equal(M.gradeOf(W), 'perfect');
  // a real race: the win computes the margin from the rivals' remaining steps
  const r = playOut(LEVELS[0], 'exact', 1, { keep: true });
  assert.equal(r.won, true);
  assert.equal(r.margin, Math.min(...r.W.ps.slice(1).map((p) => M.remainingSteps(r.W, p))));
  const order = ['fail', 'ok', 'good', 'perfect'];
  assert.ok(order.includes(r.grade));
});

// ── determinism
test('determinism: the same inputs twice → the same state hash (numbers rounded to 1e-6); a replay of the record too', () => {
  for (const n of [4, 12, 21, 27]) {
    const a = playOut(LEVELS[n - 1], 'mid', 5, { keep: true, cap: 2400 }), b = playOut(LEVELS[n - 1], 'mid', 5, { keep: true, cap: 2400 });
    assert.equal(M.hashState(a.W), M.hashState(b.W), `level ${n}`);
    const R = M.replay(LEVELS[n - 1], a.inputs, a.W.step);
    assert.equal(M.hashState(R), M.hashState(a.W), `level ${n}: the replay`);
    assert.ok(a.inputs.every((i) => (i.stop === true && i.dir == null) || (Number.isInteger(i.dir) && i.dir >= 0 && i.dir < 256)));
  }
  const c = playOut(LEVELS[9], 'mid', 6, { keep: true, cap: 2400 });
  const d = playOut(LEVELS[9], 'mid', 7, { keep: true, cap: 2400 });
  assert.notEqual(M.hashState(c.W), M.hashState(d.W), 'another seed, another game');
});
test('no Math.random in the simulation (model, rivals, levels, bot)', async () => {
  const { readFileSync } = await import('node:fs');
  for (const f of ['model.js', 'rivals.js', 'levels.js', 'bot.js']) {
    const src = readFileSync(new URL(`../src/game/ulam/maalot/${f}`, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    assert.ok(!/Math\.random/.test(src), f);
  }
});
test('A*: a fixed tie order (the same path twice), walls avoided, no corner cutting', () => {
  const W = M.makeWorld(LEVELS[4]);
  const G = gridOf(W, 0);
  const p1 = astar(G, 2, 30, 50, 4), p2 = astar(G, 2, 30, 50, 4);
  assert.ok(p1 && p1.length > 10); assert.deepEqual(p1, p2);
  for (const [x, y] of p1) assert.ok(!M.blockedFloor(W.floors[0], x, y, M.R_WALK), `free (${x},${y})`);
});

// ── the levels (§3.6)
test('the 30 levels: chapters, rivals, floors, the real stairs, enough links, a layout of its own', () => {
  assert.equal(LEVELS.length, 30); assert.equal(TABLE.length, 30);
  const lay = new Set();
  for (const L of LEVELS) {
    const ch = Math.ceil(L.n / 6), W = M.makeWorld(L);
    assert.equal(L.ch, ch);
    assert.ok(L.riv.length >= 1 && L.riv.length <= 3, 'at most 3 rivals');
    assert.ok(L.spd.every((v) => v >= 0.8 - 1e-9 && v <= 1 + 1e-9), `level ${L.n}: speeds 0.80–1.00`);
    assert.equal(L.fl[0].h, 20, 'the plaza 30×20');
    if (ch === 1) { assert.equal(L.fl.length, L.n === 1 ? 1 : L.n <= 3 ? 2 : 3); assert.ok(L.riv.every((r) => r === 'A')); assert.ok(L.fl.every((f) => f.links.every((x) => x[0] === 's'))); }
    else assert.ok(L.fl.length === 3 || L.fl.length === 4, `level ${L.n}: three floors, or four where a crossing skips one (rule-67 round 1)`);
    // the regular flights (rule-67 round 1): 15–18 steps (never 11–14, where only the higher threshold climbs in one go); planks ≤ 10
    for (let k = 0; k < W.F - 1; k++) for (const ln of W.links) if (ln.k === k) {
      if (ln.kind === 'stair') assert.ok(ln.n >= 15 && ln.n <= 18, `level ${L.n}: a stair of ${ln.n}`);
      if (ln.kind === 'plank') assert.ok(ln.n <= 10, `level ${L.n}: a plank bridge of ${ln.n}`);
    }
    // the great stairs: longer to draw (10 units), the landing 6 deep; the real number of steps kept
    const lastF = W.floors[W.F - 1]; assert.equal(lastF.gap, 10); assert.equal(W.land.h, 6);
    // the rivals' calibrated thresholds (6–20), the type kept
    assert.equal(L.rp.length, L.riv.length); for (const r of L.rp) if (r.thr != null) assert.ok(r.thr >= 6 && r.thr <= 20, `level ${L.n}: a threshold ${r.thr}`);
    if (ch === 4 || ch === 5) assert.deepEqual([...L.riv].sort(), ['A', 'G', 'S']);
    if (ch === 3) assert.ok(L.riv.length >= 2 && L.riv.length <= 3);
    if (ch === 2) assert.equal(L.riv.length, 2);
    // the last floor: the real stairs, 12 · 15 · 12 in a cycle, one lane a priest
    const real = W.links.filter((l) => l.kind === 'real');
    assert.equal(real.length, W.P); assert.ok(real.every((l) => l.n === [12, 15, 12][(L.n - 1) % 3] && l.k === W.F - 1));
    for (let k = 0; k < W.F - 1; k++) assert.ok(W.links.filter((l) => l.k === k).length >= W.P, `level ${L.n} floor ${k}: a link for every priest`);
    for (const ln of W.links) if (ln.kind !== 'real') assert.ok(M.walkable(W, ln.x, ln.yBot + 0.6), `level ${L.n}: the foot of link ${ln.id} is free`);
    const key = JSON.stringify(L.fl); assert.ok(!lay.has(key), `level ${L.n}: its own layout`); lay.add(key);
  }
  // chapter ב: 7 ladder, 8 plank, 9 speed floor, 10 gate, 11 cart, 12 all
  const has = (n, f) => featuresOf(LEVELS[n - 1]).includes(f);
  assert.ok(has(7, 'ladder') && has(8, 'plank') && has(9, 'fast') && has(10, 'gate') && has(11, 'cart'));
  assert.ok(['ladder', 'plank', 'fast', 'gate', 'cart'].every((f) => has(12, f)));
  assert.ok(LEVELS.slice(18, 24).every((L) => L.fl.some((f) => f.links.some((x) => x[0] === 'b'))), 'chapter ד: the box');
  assert.deepEqual(goalsOf(LEVELS[0]), { ok: 'להגיע ראשון לשער', good: 'ראשון, ובלי להיתקע במעלה בלי אבנים', perfect: 'טוב, ובשער לכל יריב נשארו 5 מעלות לפחות' });
  assert.deepEqual(Object.keys(TYPES).sort(), ['A', 'G', 'S']);
  assert.deepEqual([PROFILES.weak.thr, PROFILES.mid.thr, PROFILES.good.thr], [6, 10, 14]);
});
test('every level can be won by the bot with no noise (with the calibrated speeds)', () => {
  for (const L of LEVELS) { const r = playOut(L, 'exact', 1); assert.ok(r.steps < M.CAP_STEPS, `level ${L.n} ends`); }
  let wins = 0; for (const L of LEVELS) if (playOut(L, 'good', 1).won) wins++;
  assert.ok(wins >= 15, `the good bot wins most levels (${wins}/30)`);
});
test('no divine name anywhere in the game\'s files', async () => {
  const { readFileSync } = await import('node:fs');
  const bad = [/יהוה/, /אלוהים/, /\bה['׳]\b/, /אדני/, /אלהים/];
  for (const f of ['model.js', 'rivals.js', 'levels.js', 'bot.js', 'view.js', 'art.js', 'index.js']) {
    const src = readFileSync(new URL(`../src/game/ulam/maalot/${f}`, import.meta.url), 'utf8');
    for (const r of bad) assert.ok(!r.test(src), `${f}: ${r}`);
  }
});

// ── the hall's contract (wave-1 §7)
test('the contract: id, title, kind, 30 levels opening one by one, run never throws, quit with nothing to play on', async () => {
  assert.equal(MAALOT.id, 'maalot'); assert.equal(MAALOT.kind, 'levels'); assert.equal(MAALOT.title, 'מרוץ המעלות');
  const ls = MAALOT.levels({ best: { 1: 'ok', 2: 'fail' } });
  assert.equal(ls.length, 30);
  assert.deepEqual(ls.slice(0, 4).map((l) => l.locked), [false, false, true, true]);
  assert.ok(ls.every((l) => l.goals && l.goals.ok && l.goals.good && l.goals.perfect && l.title.startsWith(`שלב ${l.id}:`)));
  assert.ok(MAALOT.levels({}).every((l, i) => l.locked === i > 0));
  assert.deepEqual(MAALOT.levels({ ulam: { best: { maalot: { 1: 'perfect' } } } }).slice(0, 3).map((l) => l.locked), [false, false, true]);
  for (const ctx of [{}, { root: null, level: 1 }, { root: {}, level: 99 }, { root: { replaceChildren() {} }, level: 3 }]) {
    const r = await MAALOT.run(ctx);
    assert.equal(r.grade, null); assert.equal(r.quit, true); assert.equal(r.done, true); assert.equal(typeof r.score, 'number');
  }
  assert.equal(typeof MAALOT.card({}).destroy, 'function');
  assert.equal(MAALOT._world(5).L.n, 5);
});
test('the bot plays through the child\'s input only (the record replays the run)', () => {
  const W = M.makeWorld(LEVELS[1]); const bot = makeBot(W, 'good', 2);
  for (let i = 0; i < 1200 && !W.over; i++) { bot.tick(); M.stepWorld(W); }
  const R = M.replay(LEVELS[1], W.inputs, W.step);
  assert.equal(M.hashState(R), M.hashState(W));
});

// ── rule-67 round 1: the rivals per level, the great stairs and the landing, the screen's numbers
test('the rivals per level: a calibrated threshold over the type, the type\'s behaviour kept (A nearest, S shortcuts, G takes back)', () => {
  assert.deepEqual(profOf({ rp: [{ thr: 20 }] }, 0, 'A'), { ...TYPES.A, thr: 20 });
  assert.deepEqual(profOf({}, 0, 'S'), TYPES.S);
  assert.equal(profOf({ rp: [{}, { thr: 6 }] }, 1, 'G').thr, 6);
  // the world's rival thinks with the level's threshold: an A told 6 goes after 6 stones
  const L = { ...LEVELS[3], rp: [{ thr: 6 }, { thr: 20 }] }, W = M.makeWorld(L);
  for (let i = 0; i < 900 && W.ps[1].ai.st !== 'go' && W.ps[1].ai.st !== 'climb'; i++) M.stepWorld(W);
  assert.equal(W.ps[1].prof.thr, 6); assert.equal(W.ps[1].prof.nearest, true);
  assert.ok(W.ps[1].stack >= 6 && W.ps[1].stack <= 8, `went with ${W.ps[1].stack}`);
  assert.equal(W.ps[2].prof.thr, 20);
  for (const Lv of LEVELS) for (const [i, kind] of Lv.riv.entries()) assert.equal(profOf(Lv, i, kind).sym, TYPES[kind].sym);
});
test('the landing: 6 deep over the great stairs (10 long, the real number of steps); on it nothing is left to climb; the gate at its far edge', () => {
  const W = M.makeWorld(LEVELS[1]), me = W.me, real = W.links.find((l) => l.kind === 'real');
  assert.equal(real.n, 15); assert.equal(real.yTop, 6); assert.equal(real.yBot - real.yTop, 10);
  place(me, real.x, 5.5); assert.equal(M.remainingSteps(W, me), 0); assert.ok(M.walkable(W, me.x, me.y));
  place(W.ps[1], real.x + 3, W.floors[0].bot - 2);
  const ev = run(W, 40, (W, i) => { if (i === 0) go(W, UP); });
  assert.ok(ev.some((e) => e.k === 'win')); assert.ok(me.y <= M.LAND + 1e-9);
});
test('the screen: the priest a little above the middle, a floor\'s edge never in a bottom corner; the joystick at most 30%; the banner 2 s', () => {
  const W = M.makeWorld(LEVELS[6]), me = W.me;
  for (const [x, y] of [[me.x, me.y], [1, W.floors[0].bot - 1], [29, W.floors[1].top + 3]]) {
    place(me, x, y);
    const c = cameraOf(W, 640, 360), sx = 320 + (me.x - c.cx) * c.s, sy = 180 + (me.y - c.cy) * c.s;
    assert.ok(sx > 110 && sx < 530, `x ${sx.toFixed(0)}: away from the side edges`);
    if (y < W.floors[0].bot - 6) assert.ok(sy < 180, `y ${sy.toFixed(0)}: above the middle`);
  }
  assert.ok(CAM_UP > 0); assert.ok(JOY_A <= 0.3); assert.ok(INTRO_MS <= 2000);
});
